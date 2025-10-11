using System.Text;
using System.Text.Json;
using MusiqueService.Dtos;
using MusiqueService.SyncDataServices.Http;

namespace MusiqueService.SyncDataServices.Http
{
    public class HttpAlbumDataClient : IAlbumDataClient
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public HttpAlbumDataClient(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        public async Task SendMusiqueToAlbum(MusiqueReadDto musique)
        {
            // On sérialise l'objet musique en JSON
            var httpContent = new StringContent(
                JsonSerializer.Serialize(musique),
                Encoding.UTF8,
                "application/json"
            );

            // On envoie la requête POST vers le microservice Album
            var response = await _httpClient.PostAsync(_configuration["AlbumService"], httpContent);

            if (response.IsSuccessStatusCode)
            {
                Console.WriteLine("--> Sync POST to Album Service was OK");
            }
            else
            {
                Console.WriteLine("--> Sync POST to Album Service was NOT OK");
            }
        }
    }
}
