using Microsoft.AspNetCore.SignalR.Client;
using MusiqueService.Dtos ; 

namespace MusiqueService.AsyncDataServices;
public interface ISignalRService
{
    Task NotifyFrontAsync(List<MusiqueFrontDto> musiques);
}

public class SignalRService : ISignalRService
{
    private readonly HubConnection _hubConnection;

    public SignalRService(IConfiguration config)
    {
        var hubUrl = config["SignalR:HubUrl"] ?? "http://localhost:5000/hubs/musique";

        _hubConnection = new HubConnectionBuilder()
            .WithUrl(hubUrl)
            .WithAutomaticReconnect()
            .Build();
    }

    public async Task NotifyFrontAsync(List<MusiqueFrontDto> musiques)
    {
        if (_hubConnection.State != HubConnectionState.Connected)
            await _hubConnection.StartAsync();

        await _hubConnection.InvokeAsync("SendMusiqueList", musiques);
    }
}
