

using System.ComponentModel.DataAnnotations;

namespace MusiqueService.Models
{
    public class MusiqueModel
    {
        [Key]
        [Required]
        public int Id { get; set; }            // identifiant unique
        [Required]
        public string Titre { get; set; }      // titre de la musique
        [Required]
        public string Artiste { get; set; }    // artiste ou groupe

        public string Album { get; set; }      // nom de l'album
        [Required]
        public string Genre { get; set; }      // genre musical ()
        [Required]
        public double Duree { get; set; }    // durée du morceau en minutes

        public DateTime DateSortie { get; set; } // date de sortie
        
        [Required]
        public int AlbumId { get; set; }  // clé étrangère vers l'album
    }
}
