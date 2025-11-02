namespace MusiqueService.Dtos
{
    public class AlbumDeletedDto
    {
        public Guid AlbumId { get; set; }
        public List<Guid> MusiqueIds { get; set; } = new();
        public string Event { get; set; }
    }
}
