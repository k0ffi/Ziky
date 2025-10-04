using MusiqueService.Models;

namespace  MusiqueService.Data
{
    public interface IMusiqueRepo
    {
        bool SaveChanges()  ; 
        IEnumerable<MusiqueModel> GetAllMusique();
        MusiqueModel GetMusiqueById(Guid id);
        void CreateMusique(MusiqueModel musique);
    }
}