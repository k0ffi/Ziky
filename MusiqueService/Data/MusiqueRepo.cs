using MusiqueService.Models;
using System.Linq;
namespace MusiqueService.Data
{

    class MusiqueRepo : IMusiqueRepo
    {
        private readonly AppDbContext _context;

        public MusiqueRepo(AppDbContext context)
        {
            _context = context;
        }
        public void CreateMusique(MusiqueModel musique)
        {
            if (musique == null)
            {
                throw new ArgumentNullException(nameof(musique));
            }
            
                  _context.Musiques.Add(musique);

        }
              

        public IEnumerable<MusiqueModel> GetAllMusique()
        {
             return _context.Musiques.ToList();
        }

        public MusiqueModel GetMusiqueById(int id)
        {
            return _context.Musiques.FirstOrDefault(m => m.Id == id);
        }

        public bool SaveChanges()
        {
            return (_context.SaveChanges() >= 0);
        }
    }
}