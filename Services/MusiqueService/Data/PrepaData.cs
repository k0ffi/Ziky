using MusiqueService.Models;
using Microsoft.EntityFrameworkCore;

namespace MusiqueService.Data
{
    public static class PrepaData
    {
        public static void prepPopulation(IApplicationBuilder app, bool isProd)
        {
            using (var serviceScope = app.ApplicationServices.CreateScope())
            {
                var context = serviceScope.ServiceProvider.GetService<AppDbContext>();
                context.Database.EnsureCreated();
                seedData(context, isProd);
            }
        }

        public static void seedData(AppDbContext context, bool isProd)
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

           // if (!context.Musiques.Any())
           /* {
                Console.WriteLine("Ajout des données de test (seed)...");

                context.Musiques.AddRange(
                    new MusiqueModel()
                    {
                        MusicId = Guid.NewGuid(),
                        Titre = "Imagine",
                        Artiste = "John Lennon",
                        Genre = "Rock",
                        Duree = 3.1,
                        DateSortie = new DateTime(1971, 10, 11),
                        Album = "Imagine",
                        Audio = new FileInfoDto
                        {
                            FileId = Guid.NewGuid(),
                            Type = "audio/mpeg",
                            Path = "audio/imagine.mp3",
                            Filename = "imagine.mp3"
                        },
                        Cover = new FileInfoDto
                        {
                            FileId = Guid.NewGuid(),
                            Type = "image/jpeg",
                            Path = "covers/imagine.jpg",
                            Filename = "imagine.jpg"
                        }
                    }
                    
                    
                );

                context.SaveChanges();
                Console.WriteLine("Données de test (seed) ajoutées");
                Console.WriteLine("Nombre de musiques ajoutées : " + context.Musiques.Count());
            }
            else
            {
                Console.WriteLine("Données de test (seed) déjà présentes");
            }*/
        }
    }
}
