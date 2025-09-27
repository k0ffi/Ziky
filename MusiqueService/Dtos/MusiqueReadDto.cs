


using System.ComponentModel.DataAnnotations;

namespace MusiqueService.Dtos
{
    public class MusiqueReadDto
    {

        public int Id { get; set; }            // identifiant unique

        public string Titre { get; set; }      // titre de la musique

        public string Artiste { get; set; }    // artiste ou groupe

        public string Album { get; set; }      // nom de l'album

        public string Genre { get; set; }      // genre musical ()

        public double Duree { get; set; }    // durée du morceau

        public DateTime DateSortie { get; set; } // date de sortie
        
        public int AlbumId { get; set; }  // clé étrangère vers l'album
    }   

}