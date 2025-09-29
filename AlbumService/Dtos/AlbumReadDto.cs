

namespace AlbumService.Dtos
{
    public class AlbumReadDto
    {
        public int Id { get; set; }
        public string Titre { get; set; }
        public string Artiste { get; set; }
        public DateTime DateSortie { get; set; }
        public string Genre { get; set; }
        public string CoverUrl { get; set; }
    }
}