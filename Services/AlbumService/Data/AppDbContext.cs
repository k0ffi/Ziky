using Microsoft.EntityFrameworkCore ;
using AlbumService.Models ;
namespace AlbumService.Data
{
    public class AppDbContext : DbContext
    {

        public AppDbContext(DbContextOptions<AppDbContext> opt) :base(opt)
        {
        }

        public DbSet<AlbumModel> Albums {get ; set ;}

    }
}