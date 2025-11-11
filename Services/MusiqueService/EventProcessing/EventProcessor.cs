using System;
using System.Text.Json;
using AutoMapper;
using MusiqueService.Data;
using MusiqueService.Dtos;
using MusiqueService.Models;
using Microsoft.Extensions.DependencyInjection;
using MusiqueService.AsyncDataServices ; 
using GrpcFront; 
using Microsoft.AspNetCore.SignalR.Client;

namespace MusiqueService.EventProcessing
{
        public class EventProcessor : IEventProcessor
        {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly IMapper _mapper;
        private readonly IMessageBusClient _messageBusClient;
        //private readonly SignalRService _signalRService;
     



            public EventProcessor(IServiceScopeFactory scopeFactory,
             IMapper mapper,
             IMessageBusClient messageBusClient//,
             //SignalRService signalRService
             )
            {

                //_signalRService = signalRService;
                _scopeFactory = scopeFactory;
                _mapper = mapper;
                _messageBusClient =  messageBusClient ;  
            }

            public async Task  ProcessEvent(string message)
            {
                var eventType = DetermineEvent(message);

                switch (eventType)
                {
                    case EventType.MusiquePublished:
                        AddMusique(message);
                       // await NotifyFrontEnd(); 
                        break;
                    case EventType.Album_Deleted_To_Musique:
                        RemoveMusiquesFromAlbum(message);
                    break;
                    case EventType.UserRolePublished:
                         AddUserDetails(message) ;
                        break;
                    default:
                        break;
                }
            }

            private EventType DetermineEvent(string notifcationMessage)
            {
                Console.WriteLine("--> Determining Event");

                var eventType = JsonSerializer.Deserialize<MusiquePublishedDto>(notifcationMessage);

                switch (eventType.Event)
                {
                    case "Musique_Published":
                        Console.WriteLine("--> Musique Published Event Detected");
                        return EventType.MusiquePublished;
                    case "Album_Deleted_To_Musique":
                        Console.WriteLine("--> Album Deleted To Musique Event Detected");
                        return EventType.Album_Deleted_To_Musique ;
                    case "User_Role_Published":
                        Console.WriteLine("--> User Published Event Detected");
                        return EventType.UserRolePublished ;

                    default:
                        Console.WriteLine("--> Could not determine the event type");
                        return EventType.Undetermined;
                }
            }

        private void AddMusique(string musiquePublishedMessage)
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IMusiqueRepo>();
                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };

                var musiquePublishedDto = JsonSerializer.Deserialize<MusiquePublishedDto>(musiquePublishedMessage, options);
                

                try
                {
                    var musique = _mapper.Map<MusiqueModel>(musiquePublishedDto);
                    if (!repo.ExternalMusiqueExists(musique.MusicId))
                    {
                        repo.CreateMusique(musique);
                        repo.SaveChanges();
                        Console.WriteLine("--> Musique added!");

                        SendToAlbumService(musiquePublishedDto);

                    }
                    else
                    {
                        Console.WriteLine("--> Musique already exists...");
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"--> Could not add Musique to DB {ex.Message}");
                }
            }
        }

        private void AddUserDetails(string userPublishedMessage)
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var repo = scope.ServiceProvider.GetRequiredService<IMusiqueRepo>();
                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };

                var userPublishedDto = JsonSerializer.Deserialize<UserPublishedDto>(userPublishedMessage, options);

                try
                {
                    repo.UpdateUserDetails(userPublishedDto.Id,userPublishedDto.Role);
                    repo.SaveChanges();
                    Console.WriteLine("--> User details updated in MusiqueService!");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"--> Could not update User details in MusiqueService DB {ex.Message}");
                }
            }
        }
 /* private async Task NotifyFrontEnd()
{
    using var scope = _scopeFactory.CreateScope();
    var repo = scope.ServiceProvider.GetRequiredService<IMusiqueRepo>();

    var musiques = repo.GetAllMusique()
        .Select(mus => new MusiqueFrontDto
        {
            UserId = mus.MusicId.ToString(),
            Title = mus.Titre,
            Artist = mus.Artiste,
            Duration = $"{(int)mus.Duree}:{(int)((mus.Duree - (int)mus.Duree) * 60):D2}",
            Cover = $"http://localhost:9000/cover/{mus.Cover?.FileId}" ?? "",
            Src = $"http://localhost:8092/audio/{mus.Audio?.FileId}" ?? ""
        })
        .ToList() ;

        Console.WriteLine("----> Musiques envoyées au front-end :");
        foreach (var m in musiques)
        {
            Console.WriteLine($"- {m.Title} | {m.Artist} | {m.Duration}");
            Console.WriteLine($"  Cover: {m.Cover}");
            Console.WriteLine($"  Src:   {m.Src}");
        }
    // Ici on appelle la fonction clé
    await _signalRService.NotifyFrontAsync(musiques);
}
*/

    public void RemoveMusiquesFromAlbum(string message)
        {
            Console.WriteLine("--> Processing Album_Deleted event in MusiqueService...");

            using var scope = _scopeFactory.CreateScope();
            var musiqueRepo = scope.ServiceProvider.GetRequiredService<IMusiqueRepo>();

            AlbumDeletedDto albumDeletedDto;
            try
            {
                albumDeletedDto = JsonSerializer.Deserialize<AlbumDeletedDto>(message);
                if (albumDeletedDto == null) return;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Erreur de désérialisation : {ex.Message}");
                return;
            }

            foreach (var musiqueId in albumDeletedDto.MusiqueIds)
            {
                var musique = musiqueRepo.GetMusiqueById(musiqueId);
                if (musique != null)
                {
                    musiqueRepo.DeleteMusique(musiqueId);
                    Console.WriteLine($" Musique supprimée suite à la suppression de l’album [{albumDeletedDto.AlbumId}]");
                }
                else 
                {
                    Console.WriteLine($"La musique {musiqueId} existe pas ou déja supprimée") ; 
                }
            }

            musiqueRepo.SaveChanges();
        }

    public  void SendToAlbumService( MusiquePublishedDto musiquePublishedDto)
    {
        try
            {
                
                musiquePublishedDto.Event = "Musique_Published_To_Album";
                _messageBusClient.PublishNewMusique(musiquePublishedDto);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Could not send asynchronously: {ex.Message}");
            } 
                
    }
        enum EventType
        {
            MusiquePublished,
            AlbumDeleted,
            Album_Deleted_To_Musique,
            UserRolePublished,
            Undetermined
        }
    }
}