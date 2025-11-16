using Microsoft.AspNetCore.SignalR;
using MusiqueService.Dtos;
using MusiqueService.Hubs;

namespace MusiqueService.AsyncDataServices
{
        public class SignalRService
     {
        private readonly IHubContext<AlbumHub> _hubContext;

        public SignalRService(IHubContext<AlbumHub> hubContext)
        {
            _hubContext = hubContext;
        }

    
    }
}
