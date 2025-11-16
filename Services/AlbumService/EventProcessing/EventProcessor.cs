using System;
using System.Text.Json;
using AutoMapper;
using MusiqueService.Data;
using MusiqueService.Dtos;
using MusiqueService.Models;
using Microsoft.Extensions.DependencyInjection;
using MusiqueService.Services ; 

namespace MusiqueService.EventProcessing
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
            case EventType.Musique_Deleted_To_Album:
                RemoveMusicAsync(message);
                break;
            case EventType.Musique_Published_To_Album:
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
        case "Musique_Published_To_Album":
            Console.WriteLine("--> Musique_Created_To_Album Event Detected");
            return EventType.Musique_Published_To_Album;

        case "Musique_Deleted_To_Album":
            Console.WriteLine("--> Musique_Deleted_To_Album Event Detected");
            return EventType.Musique_Deleted_To_Album;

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
                    Console.WriteLine($" Musique ajoutée à l'album existant : [{existingAlbum.Titre}]");
                }
                else
                {
                    Console.WriteLine($" La musique existe déjà dans l'album : [{existingAlbum.Titre}]");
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
        
    public async Task RemoveMusicAsync(string message)
        {
            Console.WriteLine("--> RemoveMusicAsync ");
            using var scope = _scopeFactory.CreateScope();
            var albumService = scope.ServiceProvider.GetRequiredService<AlbumsService>();

            MusiqueDeletedDto musiqueDeletedDto;
            try
            {
                musiqueDeletedDto = JsonSerializer.Deserialize<MusiqueDeletedDto>(message);

                if (musiqueDeletedDto == null)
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
                var albums = await albumService.GetAsync();

                foreach (var album in albums)
                {
                    if (album.MusiqueIds != null && album.MusiqueIds.Contains(musiqueDeletedDto.MusicId))
                    {
                        album.MusiqueIds.Remove(musiqueDeletedDto.MusicId);
                        Console.WriteLine($" Musique supprimée de l’album [{album.Titre}]");

                        if (album.MusiqueIds.Count == 0)
                        {
                            // On supprime l’album s’il est vide
                            await albumService.RemoveAsync(album.Id);
                            Console.WriteLine($" Album supprimé car vide : [{album.Titre}]");
                        }
                        else
                        {
                            await albumService.UpdateAsync(album.Id, album);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Erreur lors de la suppression de la musique dans les albums : {ex.Message}");
            }
        }

    }

enum EventType
{
    Musique_Published_To_Album,
    Musique_Deleted_To_Album,
    Undetermined
}



}
