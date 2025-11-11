using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
namespace AlbumService.Models
{
    public class AlbumModel
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)] 
    public Guid Id { get; set; } = Guid.NewGuid() ;
        [Required]  
    public string UserId { get; set; }  
        [Required]
    public string Titre { get; set; }
        [Required]
    public string Artiste { get; set; }
   
    public DateTime DateSortie { get; set; }
     public string Genre { get; set; }
       // Navigation property pour les musiques
       public List<Guid> MusiqueIds { get; set; } = new List<Guid>();
    }




}

