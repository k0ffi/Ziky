using Microsoft.EntityFrameworkCore ;
using MusiqueService.Models ;
namespace MusiqueService.Data 
{
    public class AppDbContext : DbContext
    {

        public AppDbContext(DbContextOptions<AppDbContext> opt) :base(opt)
        {

        }

        public DbSet<MusiqueModel> Musiques {get ; set ;}

    }
}