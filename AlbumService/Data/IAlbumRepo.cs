using AlbumService.Models;

namespace  AlbumService.Data
{
    public interface IAlbumRepo
    {
        bool SaveChanges()  ; 
        IEnumerable<AlbumModel> GetAllAlbum();
        AlbumModel GetAlbumById(int id);
        void CreateAlbum(AlbumModel album);
      
    }
    
        

        

    
}