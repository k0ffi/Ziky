using MusiqueService.Models;

namespace  MusiqueService.Data
{
    public interface IMusiqueRepo
    {
        bool SaveChanges()  ; 
        IEnumerable<MusiqueModel> GetAllMusique();
        MusiqueModel GetMusiqueById(int id);
        void CreateMusique(MusiqueModel musique);
      
    }
    
        

        

    
}