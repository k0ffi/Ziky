namespace MusiqueService.Dtos
{
    public class AlbumFrontDto
    {
        public string Id { get; set; }
        public string Title { get; set; }
        public string Artist { get; set; }
        public string Cover { get; set; }
        public List<Guid> MusiqueID { get; set; }
    }
}
