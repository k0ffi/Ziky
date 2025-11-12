
namespace AlbumService.Dtos
{
    public class AlbumWriteDto
    {
        public int Guid { get; set; }
        public string UserId { get; set; }  
        public string Titre { get; set; }
        public string Artiste { get; set; }
        public DateTime DateSortie { get; set; }
        
        public string Genre { get; set; }
        public List<Guid> MusiqueIds { get; set; } = new List<Guid>();
    }
}