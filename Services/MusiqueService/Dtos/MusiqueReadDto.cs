using System;
using System.ComponentModel.DataAnnotations;
using MusiqueService.Models ; 
namespace MusiqueService.Dtos
{
    public class MusiqueReadDto
    {
        public Guid MusicId { get; set; }         // correspond à "music_id"

        public string Titre { get; set; }         // "titre"

        public string Artiste { get; set; }       // "artiste"

        public string? Album { get; set; }        // "album" (nullable)

         public Guid AlbumId { get; set; } 

        public string? Genre { get; set; }        // "genre" (nullable)

        public double Duree { get; set; }         // "duree"

        public DateTime DateSortie { get; set; }  // "date_sortie"

        public FileInfoDto Audio { get; set; }    // sous-objet "audio"

        public FileInfoDto Cover { get; set; }    // sous-objet "cover"
        public string UserId { get; set; }  
        public string Username { get; set; } 
        public string Role { get; set; } = "User" ;
    }

 
}
