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

    public async Task<List<AlbumModel>> GetAlbumsByUserIdAsync(string userId) =>
        await _AlbumsCollection.Find(x => x.UserId == userId).ToListAsync();
    public async Task CreateAsync(AlbumModel newAlbum) =>
        await _AlbumsCollection.InsertOneAsync(newAlbum);

    public async Task UpdateAsync(Guid id, AlbumModel updatedAlbum) =>
        await _AlbumsCollection.ReplaceOneAsync(x => x.Id == id, updatedAlbum);

    public async Task RemoveAsync(Guid id) =>
        await _AlbumsCollection.DeleteOneAsync(x => x.Id == id);
}
    
}