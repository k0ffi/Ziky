


using AlbumService.Models;
using AlbumService.Services;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;

namespace AlbumService.Data
{
    public static class PrepaData
    {
        public static async Task prepPopulation(IApplicationBuilder app, bool isProd)
        {
            using var serviceScope = app.ApplicationServices.CreateScope();
            var albumsService = serviceScope.ServiceProvider.GetRequiredService<AlbumsService>();

            await SeedDataAsync(albumsService, isProd);
        }

        private static async Task SeedDataAsync(AlbumsService albumsService, bool isProd)
        {
            var existingAlbums = await albumsService.GetAsync();

            if (existingAlbums == null || !existingAlbums.Any())
            {
                Console.WriteLine(" Ajout des données de test (seed) dans MongoDB...");

                var albums = new List<AlbumModel>
                {
                    new AlbumModel
                    {
                        Titre = "Album1",
                        UserId = "user123",
                        Artiste = "Artiste1",
                        DateSortie = DateTime.Now,
                        Genre = "Genre1",
                        MusiqueIds = new List<Guid>
                        {
                            Guid.Parse("f1a2b3c4-1111-4e6a-9c2d-0a1b2c3d4e5f"),
                            Guid.Parse("f2a3b4c5-2222-4e6a-9c2d-1b2c3d4e5f6a")
                        }
                    },
                    new AlbumModel
                    {
                        Titre = "Album2",
                        UserId = "user456",
                        Artiste = "Artiste2",
                        DateSortie = DateTime.Now,
                        Genre = "Genre2",
                        MusiqueIds = new List<Guid>
                        {
                            Guid.Parse("f3a4b5c6-3333-4e6a-9c2d-2c3d4e5f6a7b"),
                            Guid.Parse("f4a5b6c7-4444-4e6a-9c2d-3c4d5e6f7a8b")
                        }
                    },
                    new AlbumModel
                    {
                        Titre = "Album3",
                        Artiste = "Artiste3",
                        DateSortie = DateTime.Now,
                        Genre = "Genre3",
                        MusiqueIds = new List<Guid>
                        {
                            Guid.Parse("f5a6b7c8-5555-4e6a-9c2d-4d5e6f7a8b9c")
                        }
                    }
                };

                foreach (var album in albums)
                {
                    await albumsService.CreateAsync(album);
                }

                Console.WriteLine(" Données de test ajoutées à MongoDB !");
            }
            else
            {
                Console.WriteLine("Données de test déjà présentes dans MongoDB.");
            }
        }
    }
}


/*
using AlbumService.Models;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;



namespace AlbumService.Data 
{
    public static class PrepaData
    {
        public static void prepPopulation (IApplicationBuilder app , bool isProd )
        {
            using (var serviceScope = app.ApplicationServices.CreateScope())
            {
                var context = serviceScope.ServiceProvider.GetService<AppDbContext>();
                context.Database.EnsureCreated();
                seedData(context,  isProd);
            }
        }



        public static void seedData(AppDbContext context,bool isProd )
        {

              if (isProd)
            {
                Console.WriteLine("--> Attempting to apply migrations...");
                try
                {
                    context.Database.Migrate();
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"--> Could not run migrations: {ex.Message}");
                }
            }


            if (!context.Albums.Any())
            {
                Console.WriteLine("Ajout des données de test (seed)...");
               context.Albums.AddRange(
            new AlbumModel() 
            { 
                Id = Guid.NewGuid(),
                Titre = "Album1",
                Artiste = "Artiste1",
                DateSortie = DateTime.Now,
                Genre = "Genre1",
                MusiqueIds = new List<Guid>
                {
                    Guid.Parse("f1a2b3c4-1111-4e6a-9c2d-0a1b2c3d4e5f"),
                    Guid.Parse("f2a3b4c5-2222-4e6a-9c2d-1b2c3d4e5f6a")
                }
            },
            new AlbumModel() 
            { 
                Id = Guid.NewGuid(),
                Titre = "Album2",
                Artiste = "Artiste2",
                DateSortie = DateTime.Now,
                Genre = "Genre2",
                MusiqueIds = new List<Guid>
                {
                    Guid.Parse("f3a4b5c6-3333-4e6a-9c2d-2c3d4e5f6a7b"),
                    Guid.Parse("f4a5b6c7-4444-4e6a-9c2d-3c4d5e6f7a8b")
                }
            },
            new AlbumModel() 
            { 
                Id = Guid.NewGuid(),
                Titre = "Album3",
                Artiste = "Artiste3",
                DateSortie = DateTime.Now,
                Genre = "Genre3",
                MusiqueIds = new List<Guid>
                {
                    Guid.Parse("f5a6b7c8-5555-4e6a-9c2d-4d5e6f7a8b9c")
                }
            }
);

                context.SaveChanges();
                Console.WriteLine("Données de test (seed) ajoutées");
                Console.WriteLine("Nombre de musiques ajoutées : " + context.Albums.Count() );
            }
            else
            {
                Console.WriteLine("Données de test (seed) déjà présentes");
            }
        }
    }
}
*/ 