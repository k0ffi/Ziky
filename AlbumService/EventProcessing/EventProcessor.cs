using System;
using System.Text.Json;
using AutoMapper;
using AlbumService.Data;
using AlbumService.Dtos;
using AlbumService.Models;
using Microsoft.Extensions.DependencyInjection;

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
                AddAlbum(message);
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
            case "Album_Published":
                Console.WriteLine("--> Album Published Event Detected");
                return EventType.AlbumPublished;
            default:
                Console.WriteLine("--> Could not determine the event type");
                return EventType.Undetermined;
        }
    }

    private void AddAlbum(string AlbumPublishedMessage)
    {
        using (var scope = _scopeFactory.CreateScope())
        {
            var repo = scope.ServiceProvider.GetRequiredService<IAlbumRepo>();

            var musiquePublishedDto = JsonSerializer.Deserialize<MusiquePublishedDto>(AlbumPublishedMessage);

            try
            {
                
               AddMusicToAlbum(musiquePublishedDto,repo) ;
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

}

enum EventType
{
    AlbumPublished,
    Undetermined
}





}
