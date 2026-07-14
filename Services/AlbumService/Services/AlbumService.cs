using Microsoft.Extensions.Options;
using MongoDB.Driver;
using AlbumService.Models   ; 

namespace AlbumService.Services
{


public class AlbumsService {
    private readonly IMongoCollection<AlbumModel> _AlbumsCollection;

    public AlbumsService(
        IOptions<AlbumStoreDatabaseSettings> AlbumStoreDatabaseSettings)
    {
        var mongoClient = new MongoClient(
            AlbumStoreDatabaseSettings.Value.ConnectionString);

        var mongoDatabase = mongoClient.GetDatabase(
            AlbumStoreDatabaseSettings.Value.DatabaseName);

        _AlbumsCollection = mongoDatabase.GetCollection<AlbumModel>(
            AlbumStoreDatabaseSettings.Value.CollectionName);
    }

    public async Task<List<AlbumModel>> GetAsync() =>
        await _AlbumsCollection.Find(_ => true).ToListAsync();

    public async Task<AlbumModel?> GetAsync(Guid id) =>
        await _AlbumsCollection.Find(x => x.Id == id).FirstOrDefaultAsync();

    public async Task CreateAsync(AlbumModel newAlbum) =>
        await _AlbumsCollection.InsertOneAsync(newAlbum);

    public async Task  AddMusicToAlbumAsync (Guid albumId, Guid musicId)
    {
        var album = await GetAsync(albumId);
        if (album != null)
        {
            if (album.MusiqueIds == null)
            {
                album.MusiqueIds = new List<Guid>();
                album.MusiqueIds.Add(musicId);
                await UpdateAsync(albumId, album);
            }

            if (!album.MusiqueIds.Contains(musicId))
            {
                album.MusiqueIds.Add(musicId);
                await UpdateAsync(albumId, album);
                var message = $" Musique ajoutée à l'album existant : [{album.Titre}]" ;
                Console.WriteLine(message) ;
             
            }
            else
            {
                var message = $" La musique existe déjà dans l'album : [{album.Titre}]" ; 
                Console.WriteLine(message) ;
               
            }
           
        }
    }   
    public async Task  RemoveMusicFromAlbumAsync (Guid albumId, Guid musicId)
    {
        var album = await GetAsync(albumId);
        if (album != null && album.MusiqueIds != null && album.MusiqueIds.Contains(musicId))
        {
            album.MusiqueIds.Remove(musicId);
            await UpdateAsync(albumId, album);
            var message = $" Musique supprimée de l'album existant : [{album.Titre}]" ;
            Console.WriteLine(message) ;
        }
        else
        {
            var message = $" La musique n'existe pas dans l'album : [{album?.Titre}]" ; 
            Console.WriteLine(message) ;
        }
    }

    public async Task UpdateAsync(Guid id, AlbumModel updatedAlbum) =>
        await _AlbumsCollection.ReplaceOneAsync(x => x.Id == id, updatedAlbum);

    public async Task RemoveAsync(Guid id) =>
        await _AlbumsCollection.DeleteOneAsync(x => x.Id == id);
}
    
}