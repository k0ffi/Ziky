using System;
using System.ComponentModel.DataAnnotations;
using MusiqueService.Models ; 
namespace MusiqueService.Dtos
{
    public class MusiqueWriteDto
    {
        
        public Guid MusicId { get; set; }   
        [Required]
        public string Titre { get; set; }       // "titre"

        [Required]
        public string Artiste { get; set; }     // "artiste"

        public string? Album { get; set; }      // "album" (nullable)
        
        public Guid AlbumId { get; set; } 
        
        public string? Genre { get; set; }      // "genre" (nullable)

        [Required]
        public double Duree { get; set; }       // "duree"

        [Required]
        public DateTime DateSortie { get; set; } // "date_sortie"

        [Required]
        public FileInfoDto Audio { get; set; }  // sous-objet "audio"

        [Required]
        public FileInfoDto Cover { get; set; }  // sous-objet "cover"
        [Required]
        public string UserId { get; set; }  
        public string Username { get; set; } 
        public string Role { get; set; } = "User" ;
    }

 
}
