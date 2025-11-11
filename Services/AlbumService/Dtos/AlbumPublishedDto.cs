
namespace AlbumService.Dtos
{
    public class AlbumPublishedDto 
    {
        public Guid Id { get; set; }
        public string UserId { get; set; }  
        public string Titre { get; set; }
        public string Artiste { get; set; }
        public DateTime DateSortie { get; set; }
        public string Genre { get; set; }
        public string CoverUrl { get; set; }
        public string Event { get; set; }   
    }
}