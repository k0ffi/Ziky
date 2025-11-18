using Microsoft.AspNetCore.SignalR;
using AlbumService.Dtos;
using AlbumService.Data ; 
using AlbumService.Services; 
using AlbumService.Models ; 
using AutoMapper;


namespace AlbumService.Hubs
{
    public class AlbumHub : Hub
    {
        
    private readonly AlbumsService _albumsService ; 
    private readonly IMapper _mapper ; 

    public AlbumHub ( AlbumsService albumsService ,
        IMapper mapper )
        {
            _mapper  = mapper; 
            _albumsService = albumsService; 
        }

    // méthodes que le front peut appeler
    public async Task<IEnumerable<AlbumFrontDto>> GetAllAlbumsSignalR()
        {
            var albums = (await _albumsService.GetAsync())
                .Select(alb => new AlbumFrontDto
                {
                    Id = alb.Id.ToString(),
                    Title = alb.Titre,
                    Artist = alb.Artiste,
                    Cover = alb.Cover , 
                    MusiqueID = alb.MusiqueIds
                })
                .ToList() ;
            return await Task.FromResult(albums);   
    }

    // create  album signalR method

        public async void  CreateAlbumSignalR(string albumName )
        {
            var newAlbum = new AlbumModel
            {
                Titre = albumName,
            };

            await _albumsService.CreateAsync(newAlbum);// Album crée 
        
        }

        // ajouter musique à l'album signalR method
        public async Task AddMusicToAlbumSignalR(MusiquePublishedDto musiquePublishedDto)
        {
          await _albumsService.AddMusicToAlbumAsync(musiquePublishedDto.AlbumId, musiquePublishedDto.MusicId);
        }

        // ajouter un liste de musique à l'album signalR method
        public async Task AddListMusicToAlbumSignalR(Guid albumId, List<Guid> musicIds)
        {
            foreach (var musicId in musicIds)
            {
                await _albumsService.AddMusicToAlbumAsync(albumId, musicId);            
            }
        }

        // remove musique de l'album signalR method
        public async Task RemoveMusicFromAlbumSignalR(Guid IDalbum ,  Guid musicId)
        {
          await _albumsService.RemoveMusicFromAlbumAsync(IDalbum, musicId);
        }

        // remode album signalR method
        public async Task RemoveAlbumSignalR ( Guid albumId)
        {
            await _albumsService.RemoveAsync(albumId);  
        }

        
        

}   
}
