using Microsoft.AspNetCore.SignalR;
using AlbumService.Dtos;
using AlbumService.Hubs ;

namespace AlbumService.AsyncDataServices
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
