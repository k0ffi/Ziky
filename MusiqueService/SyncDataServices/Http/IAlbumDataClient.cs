using System.Threading.Tasks;
using MusiqueService.Dtos;

namespace MusiqueService.SyncDataServices.Http
{
    public interface IAlbumDataClient
    {
        Task SendMusiqueToAlbum(MusiqueReadDto musique);
    }
}
