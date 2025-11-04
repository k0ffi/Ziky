using MusiqueService.Models;

namespace  MusiqueService.Data
{
    public interface IMusiqueRepo
    {
        bool SaveChanges()  ; 
        IEnumerable<MusiqueModel> GetAllMusique();
        MusiqueModel GetMusiqueById(Guid id);
        void CreateMusique(MusiqueModel musique);
        bool ExternalMusiqueExists(Guid musicId) ;
        void DeleteMusique(Guid musicId); 
        void UpdateUserDetails(string userId, string role);    }
}