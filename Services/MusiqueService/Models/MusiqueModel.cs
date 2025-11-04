using System.ComponentModel.DataAnnotations;

namespace MusiqueService.Models
{
    public class MusiqueModel
    {
        [Key]
        [Required]
        public Guid MusicId { get; set; }   =  Guid.NewGuid();   // correspond à "music_id" (UUID)

        [Required]
        public string Titre { get; set; }    // titre de la musique

        [Required]
        public string Artiste { get; set; }  // artiste ou groupe

       
        public string? Album { get; set; }   // nom de l’album (nullable)

        public Guid  AlbumId { get ; set  ;  } =  Guid.NewGuid()  ;  

        public string? Genre { get; set; }   // genre musical (nullable)

        [Required]
        public double Duree { get; set; }    // durée du morceau en minutes

        public DateTime DateSortie { get; set; } // date de sortie
        
        public Guid AudioId { get; set; }
        public Guid CoverId { get; set; }

        [Required]
        public string UserId { get; set; }  // vient du token JWT

        public string? Username { get; set; } // juste pour affichage dans les listes

        public string? Role { get; set; } // Role de l'utilisateur
 

        // Fichier audio associé
        public FileInfoDto Audio { get; set; }

        // Image de couverture associée
        public FileInfoDto Cover { get; set; }
    }

    // Sous-modèle pour les fichiers (audio & cover)
    public class FileInfoDto
    {
        [Key]
        public Guid FileId { get; set; }   =   Guid.NewGuid();  // correspond à "file_id" (UUID)

        [Required]
        public string Type { get; set; }     // type MIME (ex: audio/mpeg, image/jpeg)

        [Required]
        public string Path { get; set; }     // chemin du fichier

        [Required]
        public string Filename { get; set; } // nom du fichier
    }
}

