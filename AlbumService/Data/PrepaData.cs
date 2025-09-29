using AlbumService.Models;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;


namespace AlbumService.Data 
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
            if (!context.Albums.Any())
            {
                Console.WriteLine("Ajout des données de test (seed)...");
                context.Albums.AddRange(
                    new AlbumModel() { Id = 1 , Titre = "Album1", Artiste = "Artiste1", DateSortie= DateTime.Now, Genre="Genre1" ,CoverUrl=""},
                    new AlbumModel() { Id =2 ,  Titre ="Album2", Artiste = "Artiste2",  DateSortie= DateTime.Now, Genre="Genre2" ,CoverUrl=""},
                    new AlbumModel() { Id =3   , Titre = "Album3", Artiste = "Artiste3", DateSortie= DateTime.Now, Genre="Genre2",CoverUrl="" }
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