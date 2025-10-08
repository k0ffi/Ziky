using System;
using System.Text.Json;
using AutoMapper;
using AlbumService.Data;
using AlbumService.Dtos;
using AlbumService.Models;
using Microsoft.Extensions.DependencyInjection;
using AlbumService.Services ; 

namespace AlbumService.EventProcessing
{
public class EventProcessor : IEventProcessor
{
private readonly IServiceScopeFactory _scopeFactory;
private readonly IMapper _mapper;


    public EventProcessor(IServiceScopeFactory scopeFactory, IMapper mapper)
    {
        _scopeFactory = scopeFactory;
        _mapper = mapper;
    }

    public void ProcessEvent(string message)
    {
        var eventType = DetermineEvent(message);

        switch (eventType)
        {
            case EventType.AlbumPublished:
                AddAlbumAsync(message);
                break;
            default:
                Console.WriteLine(" Break ")  ; 
                break;
        }
    }

    private EventType DetermineEvent(string notifcationMessage)
    {
        Console.WriteLine("--> Determining Event");

        var eventType = JsonSerializer.Deserialize<MusiquePublishedDto>(notifcationMessage);

        switch (eventType.Event)
        {
            case "Album_Published":
                Console.WriteLine("--> Album Published Event Detected");
                return EventType.AlbumPublished;
            default:
                Console.WriteLine("--> Could not determine the event type");
                return EventType.Undetermined;
        }
    }

    public async Task AddAlbumAsync(string albumPublishedMessage)
        {
             Console.WriteLine("--> AddAlbumAsync ");
            using var scope = _scopeFactory.CreateScope();
            var albumService = scope.ServiceProvider.GetRequiredService<AlbumsService>();

            MusiquePublishedDto musiquePublishedDto;
            try
            {
                musiquePublishedDto = JsonSerializer.Deserialize<MusiquePublishedDto>(albumPublishedMessage);
                 Console.WriteLine("--> Message  deserialiser ");

                if (musiquePublishedDto == null)
                {
                    Console.WriteLine("--> Message reçu invalide (null).");
                    return;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Erreur de désérialisation du message : {ex.Message}");
                return;
            }

            try
            {
                Console.WriteLine(" ---> Ajout de la musique dans l'album...");
                await AddMusicToAlbumAsync(musiquePublishedDto, albumService);
                Console.WriteLine(" ---> Musique ajoutée avec succès !");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Impossible d'ajouter l'album dans MongoDB : {ex.Message}");
            }
        }

        private async Task AddMusicToAlbumAsync(MusiquePublishedDto musiqueDto, AlbumsService albumService)
        {
            if (musiqueDto == null)
                throw new ArgumentNullException(nameof(musiqueDto));

            var existingAlbum = await albumService.GetAsync(musiqueDto.AlbumId);

            if (existingAlbum != null)
            {
                // L’album existe déjà
                if (existingAlbum.MusiqueIds == null)
                    existingAlbum.MusiqueIds = new List<Guid>(); // on cree une nouvelle liste d'Id 

                if (!existingAlbum.MusiqueIds.Contains(musiqueDto.MusicId))
                {
                    existingAlbum.MusiqueIds.Add(musiqueDto.MusicId);// on ajoute  le nouvelle id dans l'album
                    await albumService.UpdateAsync(existingAlbum.Id, existingAlbum);
                    Console.WriteLine($"🎵 Musique ajoutée à l'album existant : [{existingAlbum.Titre}]");
                }
                else
                {
                    Console.WriteLine($"⚠️ La musique existe déjà dans l'album : [{existingAlbum.Titre}]");
                }
            }
            else
            {
                //  Crée un nouvel album à partir de la musique (AlbumId)
                var newAlbum = new AlbumModel
                {
                    Id = musiqueDto.AlbumId,
                    Titre = musiqueDto.Album,
                    Artiste = musiqueDto.Artiste,
                    Genre = musiqueDto.Genre,
                    DateSortie = musiqueDto.DateSortie,
                    MusiqueIds = new List<Guid> { musiqueDto.MusicId }
                };

                await albumService.CreateAsync(newAlbum);
                Console.WriteLine($" Nouvel album créé : [{newAlbum.Titre}]");
            }
        }
    }


















/*
    private void AddAlbum(string AlbumPublishedMessage)
    {
        using (var scope = _scopeFactory.CreateScope())
        {
            var repo = scope.ServiceProvider.GetRequiredService<IAlbumRepo>();

            var musiquePublishedDto = JsonSerializer.Deserialize<MusiquePublishedDto>(AlbumPublishedMessage);

            try
            {
               Console.WriteLine(" ---> Ajout de de la musique dans l'album ...") ; 
               AddMusicToAlbum(musiquePublishedDto,repo) ;
               Console.WriteLine(" ---> Musique  ajouté  !!! ") ;  
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Could not add Album to DB {ex.Message}");
            }
        }
    }

    public void AddMusicToAlbum(MusiquePublishedDto musiqueDto, IAlbumRepo repository)
    {
    if (musiqueDto == null)
        throw new ArgumentNullException(nameof(musiqueDto));

    //  Vérifie si l’album existe déjà via AlbumId
    var existingAlbum = repository.GetAlbumById(musiqueDto.AlbumId);

    if (existingAlbum != null)
    {
        //  L’album existe  on ajoute juste l’id de la musique s’il n’existe pas déjà
        if (existingAlbum.MusiqueIds == null)
            existingAlbum.MusiqueIds = new List<Guid>();

        if (!existingAlbum.MusiqueIds.Contains(musiqueDto.MusicId))
        {
            existingAlbum.MusiqueIds.Add(musiqueDto.MusicId);
            repository.UpdateAlbum(existingAlbum);
            Console.WriteLine($" Musique ajoutée à l'album existant : {existingAlbum.Titre}");
        }
        else
        {
            Console.WriteLine($" La musique existe déjà dans l'album : {existingAlbum.Titre}");
        }
    }
    else
    {
        //  L’album n’existe pas  on le crée à partir des infos de la musique
        var newAlbum = new AlbumModel
        {
            Id = musiqueDto.AlbumId,
            Titre = musiqueDto.Album,
            Artiste = musiqueDto.Artiste,
            Genre = musiqueDto.Genre,
            DateSortie = musiqueDto.DateSortie,
            MusiqueIds = new List<Guid> { musiqueDto.MusicId }
        };

        repository.CreateAlbum(newAlbum);
        Console.WriteLine($" Nouvel album créé : {newAlbum.Titre}");
    }

    repository.SaveChanges();
}
*/



enum EventType
{
    AlbumPublished,
    Undetermined
}


}
