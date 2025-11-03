/*using System;
using System.Text.Json;
using AutoMapper;
using UserService.Data;
using UserService.Dtos;
using UserService.Models;
using Microsoft.Extensions.DependencyInjection;
using UserService.AsyncDataServices ; 



namespace UserService.EventProcessing
{
        public class EventProcessor : IEventProcessor
        {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly IMapper _mapper;
        private readonly IMessageBusClient _messageBusClient;


            public EventProcessor(IServiceScopeFactory scopeFactory,
             IMapper mapper,
             IMessageBusClient messageBusClient
             )
            {
                _scopeFactory = scopeFactory;
                _mapper = mapper;
                _messageBusClient =  messageBusClient ;  
            }

            public void ProcessEvent(string message)
            {
                var eventType = DetermineEvent(message);

                switch (eventType)
                {
                    case EventType.MusiquePublished:
                        AddMusique(message);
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

                    var musiquePublishedDto = JsonSerializer.Deserialize<MusiquePublishedDto>(musiquePublishedMessage);

                    try
                    {
                        var musique = _mapper.Map<MusiqueModel>(musiquePublishedDto);
                        if (!repo.ExternalMusiqueExists(musique.MusicId))
                        {
                            repo.CreateMusique(musique);
                            repo.SaveChanges();
                            Console.WriteLine("--> Musique added!");

                            SendToAlbumService(musiquePublishedDto) ; 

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
            

            public  void SendToAlbumService( MusiquePublishedDto musiquePublishedDto)
            {
                try
                    {
                        musiquePublishedDto.Event = "Album_Published";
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
            Undetermined
        }


        }
}*/