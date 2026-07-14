using AlbumService.Models;

namespace  AlbumService.Data
{
    public interface IAlbumRepo
    {
        bool SaveChanges()  ; 
        IEnumerable<AlbumModel> GetAllAlbum();
        AlbumModel GetAlbumById(Guid id);
        void CreateAlbum(AlbumModel album);
        void UpdateAlbum(AlbumModel album) ;
      
    }
    
        

        

    
}