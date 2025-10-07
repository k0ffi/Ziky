using AlbumService.Models;
using System.Linq;
namespace AlbumService.Data
{

    class AlbumRepo : IAlbumRepo
    {
        private readonly AppDbContext _context;

        public AlbumRepo(AppDbContext context)
        {
            _context = context;
        }
        public void CreateAlbum(AlbumModel album)
        {
            if (album == null)
            {
                throw new ArgumentNullException(nameof(album));
            }
            
                  _context.Albums.Add(album);

        }
        public void UpdateAlbum(AlbumModel album )
        { 
            if( album==null)
                throw  new ArgumentNullException ( nameof(album)); 
            _context.Albums.Update(album) ;  
        }
              

        public IEnumerable<AlbumModel> GetAllAlbum()
        {
             return _context.Albums.ToList();
        }

        public AlbumModel GetAlbumById(Guid id)
        {
            return _context.Albums.FirstOrDefault(a => a.Id == id);
        }

        public bool SaveChanges()
        {
            return (_context.SaveChanges() >= 0);
        }
    }
}