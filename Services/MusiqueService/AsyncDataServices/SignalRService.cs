using Microsoft.AspNetCore.SignalR;
using MusiqueService.Dtos;
using MusiqueService.Hubs;

namespace MusiqueService.AsyncDataServices
{

/*
    public class SignalRService
    {
        private readonly IHubContext<MusiqueHub> _hubContext;

        public SignalRService(IHubContext<MusiqueHub> hubContext)
        {
            _hubContext = hubContext;
        }

        // La fonction à appeler pour notifier le front
        public async Task NotifyFrontAsync(List<MusiqueFrontDto> musiques)
        {
            // Envoie à tous les clients connectés
            await _hubContext.Clients.All.SendAsync("UpdateMusiqueList", musiques);
            Console.WriteLine("-------> [Front Notifié] Liste des musiques envoyées");
        }
    }*/
}
