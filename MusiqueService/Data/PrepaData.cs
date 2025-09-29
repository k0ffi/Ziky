using MusiqueService.Models;
using Microsoft.EntityFrameworkCore ; 

namespace MusiqueService.Data 
{
    public static class PrepaData
    {
        public static void prepPopulation (IApplicationBuilder app, bool isProd)
        {
            using (var serviceScope = app.ApplicationServices.CreateScope())
            {
                var context = serviceScope.ServiceProvider.GetService<AppDbContext>();
                context.Database.EnsureCreated();
                seedData(context, isProd);
            }
        }



        public static void seedData(AppDbContext context , bool isProd)
        {

             if(isProd)
            {
                Console.WriteLine("--> Attempting to apply migrations...");
                try
                {
                    context.Database.Migrate();
                }
                catch(Exception ex)
                {
                    Console.WriteLine($"--> Could not run migrations: {ex.Message}");
                }
            }
            if (!context.Musiques.Any())
            {
                Console.WriteLine("Ajout des données de test (seed)...");
                context.Musiques.AddRange(
                    new MusiqueModel() { Titre = "Imagine", Artiste = "John Lennon", Genre = "Rock", Duree = 3.1, DateSortie = new DateTime(1971, 10, 11) ,AlbumId = 1},
                    new MusiqueModel() { Titre = "Billie Jean", Artiste = "Michael Jackson", Genre = "Pop", Duree = 3.1, DateSortie = new DateTime(1983, 1, 2) , AlbumId = 1 },
                    new MusiqueModel() { Titre = "Bohemian Rhapsody", Artiste = "Queen",  Genre = "Rock", Duree = 5.55, DateSortie = new DateTime(1975, 10, 31), AlbumId = 3 },
                    new MusiqueModel() { Titre = "Like a Rolling Stone", Artiste = "Bob Dylan",  Genre = "Folk Rock", Duree = 6.13, DateSortie = new DateTime(1965, 7, 20), AlbumId = 2 },
                    new MusiqueModel() { Titre = "Smells Like Teen Spirit", Artiste = "Nirvana", Genre = "Grunge", Duree = 5.01, DateSortie = new DateTime(1991, 9, 10), AlbumId = 2 }
                );
                context.SaveChanges();
                Console.WriteLine("Données de test (seed) ajoutées");
                Console.WriteLine("Nombre de musiques ajoutées : " + context.Musiques.Count());
            }
            else
            {
                Console.WriteLine("Données de test (seed) déjà présentes");
            }
        }
    }
}