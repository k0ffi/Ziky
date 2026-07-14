using Microsoft.AspNetCore.SignalR;
using System;
using System.Threading.Tasks;
using Grpc.Net.Client;
using Google.Protobuf;
using Shazam; // Namespace généré par proto
using System;
using System.Text.Json;
using System.Text.RegularExpressions;




namespace ShazamHubNamespace
{
    public class ShazamHub : Hub
    {
        private readonly string _grpcServerUrl = "http://web:5051"; // web est le nom du docker python

       public string ExtractTitle(string rawMessage)
{
    try
    {
        // Remplacer les apostrophes simples par des doubles pour obtenir un JSON valide
        string jsonString = Regex.Replace(rawMessage, @"'", "\"");

        // Parser le JSON
        using var doc = JsonDocument.Parse(jsonString);

        if (doc.RootElement.TryGetProperty("title", out var titleProp))
        {
            return titleProp.GetString() ?? "";
        }
        return ""; // fallback si pas de "title"
    }
    catch (Exception ex)
    {
        Console.WriteLine("Erreur extraction title: " + ex.Message);
        return rawMessage; // fallback : renvoyer le message complet si parse échoue
    }
}
     

        public async Task SendAudio(string requestId, string audioPath, string audioBase64)
        {
            var callerId = Context.ConnectionId;
            Console.WriteLine($"[Client] Audio reçu → req={requestId} caller={callerId}");

            // Forward aux workers SignalR
            await Clients.Group("workers").SendAsync(
                "ReceiveSendAudio",
                requestId,
                callerId,
                audioPath,
                audioBase64
            );

            // Envoyer à Python via gRPC
            try
            {
                using var channel = GrpcChannel.ForAddress(_grpcServerUrl);
                var client = new ShazamService.ShazamServiceClient(channel);

                // Convertir Base64 → bytes
                var audioBytes = Convert.FromBase64String(audioBase64);

                var request = new SendAudioRequest
                {
                    AudioPath = audioPath ?? "",
                    AudioContent = ByteString.CopyFrom(audioBytes)
                };

                var response = await client.SendAudioAsync(request);
                Console.WriteLine($"[gRPC] Audio envoyé → Success={response.Success}, Message={response.Message}");

                // RENVOI AU CLIENT QUI A APPELÉ SendAudio
                await Clients.Caller.SendAsync("ReceiveResult", requestId, response.Success, response.Message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[gRPC] Erreur gRPC: {ex.Message}");
                // Envoi de l'erreur au client
                await Clients.Caller.SendAsync("ReceiveResult", requestId, false, ex.Message);
            }
        }



        public async Task SendAudioGetNameOnly(string requestId, string audioPath, string audioBase64)
        {
            var callerId = Context.ConnectionId;
            Console.WriteLine($"[Client] Audio reçu → req={requestId} caller={callerId}");

            // Forward aux workers SignalR
            await Clients.Group("workers").SendAsync(
                "ReceiveSendAudio",
                requestId,
                callerId,
                audioPath,
                audioBase64
            );

            // Envoyer à Python via gRPC
            try
            {
                using var channel = GrpcChannel.ForAddress(_grpcServerUrl);
                var client = new ShazamService.ShazamServiceClient(channel);

                // Convertir Base64 → bytes
                var audioBytes = Convert.FromBase64String(audioBase64);

                var request = new SendAudioRequest
                {
                    AudioPath = audioPath ?? "",
                    AudioContent = ByteString.CopyFrom(audioBytes)
                };
                var response = await client.SendAudioAsync(request);
                                
            
                string titleOnly = ExtractTitle(response.Message);
                Console.WriteLine($"[gRPC] Audio envoyé → Success={response.Success}, Message={titleOnly}");
                await Clients.Caller.SendAsync("ReceiveResult",titleOnly);
                // RENVOI AU CLIENT QUI A APPELÉ SendAudio
        
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[gRPC] Erreur gRPC: {ex.Message}");
                // Envoi de l'erreur au client
                await Clients.Caller.SendAsync("ReceiveResult", requestId, false, ex.Message);
            }
        }






















        public async Task Ping(string message)
        {
            var callerId = Context.ConnectionId;
            Console.WriteLine($"[Client] Ping reçu → caller={callerId}");

            await Clients.Group("workers").SendAsync(
                "ReceivePing",
                callerId,
                message
            );

            try
            {
                using var channel = GrpcChannel.ForAddress(_grpcServerUrl);
                var client = new ShazamService.ShazamServiceClient(channel);

                var request = new PingRequest { Message = message };
                var response = await client.PingAsync(request);

                Console.WriteLine($"[gRPC] Ping reply → ok={response.Ok}, reply={response.Reply}");

                // RENVOI AU CLIENT
                await Clients.Caller.SendAsync("ReceivePingResult", response.Ok, response.Reply);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[gRPC] Erreur ping gRPC: {ex.Message}");
                await Clients.Caller.SendAsync("ReceivePingResult", false, ex.Message);
            }
        }
    }
}
