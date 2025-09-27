using System.Threading.Tasks;
using MusiqueService.Dtos;

namespace MusiqueService.SyncDataService.Http
{
    public interface IAlbumDataClient
    {
        Task SendMusiqueToAlbum(MusiqueReadDto musique);
    }
}
