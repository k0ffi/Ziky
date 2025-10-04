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
        public DbSet<FileInfoDto> Files { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    modelBuilder.Entity<MusiqueModel>()
    .HasOne(m => m.Audio)
    .WithMany()
    .HasForeignKey(m => m.AudioId)
    .OnDelete(DeleteBehavior.Restrict);

    modelBuilder.Entity<MusiqueModel>()
    .HasOne(m => m.Cover)
    .WithMany()
    .HasForeignKey(m => m.CoverId)
    .OnDelete(DeleteBehavior.Restrict);

}




    }
}