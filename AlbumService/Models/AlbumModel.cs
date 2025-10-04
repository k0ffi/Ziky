
using System.ComponentModel.DataAnnotations;
namespace AlbumService.Models
{
    public class AlbumModel
    {
        [Key]
        [Required]
    public int Id { get; set; }
        [Required]  
    public string Titre { get; set; }
        [Required]
    public string Artiste { get; set; }
    
    public DateTime DateSortie { get; set; }
    public string Genre { get; set; }
    public string CoverUrl { get; set; }
    }
}
