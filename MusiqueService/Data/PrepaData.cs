using MusiqueService.Models;


namespace MusiqueService.Data 
{
    public static class PrepaData
    {
        public static void prepPopulation (IApplicationBuilder app)
        {
            using (var serviceScope = app.ApplicationServices.CreateScope())
            {
                var context = serviceScope.ServiceProvider.GetService<AppDbContext>();
                context.Database.EnsureCreated();
                seedData(context);
            }
        }



        public static void seedData(AppDbContext context)
        {
            if (!context.Musiques.Any())
            {
                Console.WriteLine("Ajout des données de test (seed)...");
                context.Musiques.AddRange(
                    new MusiqueModel() { Titre = "Imagine", Artiste = "John Lennon", Album = "Imagine", Genre = "Rock", Duree = 3.1, DateSortie = new DateTime(1971, 10, 11) },
                    new MusiqueModel() { Titre = "Billie Jean", Artiste = "Michael Jackson", Album = "Thriller", Genre = "Pop", Duree = 3.1, DateSortie = new DateTime(1983, 1, 2) },
                    new MusiqueModel() { Titre = "Bohemian Rhapsody", Artiste = "Queen", Album = "A Night at the Opera", Genre = "Rock", Duree = 5.55, DateSortie = new DateTime(1975, 10, 31) },
                    new MusiqueModel() { Titre = "Like a Rolling Stone", Artiste = "Bob Dylan", Album = "Highway 61 Revisited", Genre = "Folk Rock", Duree = 6.13, DateSortie = new DateTime(1965, 7, 20) },
                    new MusiqueModel() { Titre = "Smells Like Teen Spirit", Artiste = "Nirvana", Album = "Nevermind", Genre = "Grunge", Duree = 5.01, DateSortie = new DateTime(1991, 9, 10) }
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