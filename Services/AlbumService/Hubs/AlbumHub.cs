using Microsoft.AspNetCore.SignalR;
using MusiqueService.Dtos;
using MusiqueService.Data ; 
using MusiqueService.Services; 
using MusiqueService.Models ; 
using AutoMapper;


namespace MusiqueService.Hubs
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

        public async void  CreateAlbumSignalR(string albumName, List<Guid> musiquesID )
        {
            var newAlbum = new AlbumModel
            {
                Titre = albumName,
                MusiqueIds = musiquesID
            };

            await _albumsService.CreateAsync(newAlbum);// Album crée 
        
        }

}   
}
