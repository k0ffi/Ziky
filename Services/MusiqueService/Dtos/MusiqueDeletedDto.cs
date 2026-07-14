using System;
namespace MusiqueService.Dtos
{
    public class MusiqueDeletedDto
    {
        public Guid MusicId { get; set; }
        public string Event { get; set; }
    }
}
