using Microsoft.AspNetCore.SignalR;
using MusiqueService.Dtos;
using MusiqueService.Data ; 
using AutoMapper;


namespace MusiqueService.Hubs
{
    public class MusiqueHub : Hub
    {
        private readonly IMusiqueRepo _repo; 
        private readonly IMapper _mapper; 

        public MusiqueHub ( IMusiqueRepo repo ,
            IMapper mapper )
            {
                _mapper  = mapper; 
                _repo = repo; 
            }


        // Ici tu peux ajouter des méthodes que le front peut appeler
        public async Task<IEnumerable<MusiqueFrontDto>> GetAllMusiquesSignalR()
        {
            var musiques = _repo.GetAllMusique()
                .Select(mus => new MusiqueFrontDto
                {
                    UserId = mus.MusicId.ToString(),
                    Title = mus.Titre,
                    Artist = mus.Artiste,
                    Duration = $"{(int)mus.Duree}:{(int)((mus.Duree - (int)mus.Duree) * 60):D2}",
                    Cover = $"http://localhost:9000/cover/{mus.Cover?.FileId}" ?? "",
                    Src = $"http://localhost:8092/audio/{mus.Audio?.FileId}" ?? ""
                })
                .ToList();
            return await Task.FromResult(musiques);
        }

        public async Task GetAllMusiquesByUserId( string userId)
        {
            var musiques = _repo.GetAllMusique()
                .Where( m => m.UserId == userId)
                .Select(mus => new MusiqueFrontDto
                {
                    UserId = mus.MusicId.ToString(),
                    Title = mus.Titre,
                    Artist = mus.Artiste,
                    Duration = $"{(int)mus.Duree}:{(int)((mus.Duree - (int)mus.Duree) * 60):D2}",
                    Cover = $"http://localhost:9000/cover/{mus.Cover?.FileId}" ?? "",
                    Src = $"http://localhost:8092/audio/{mus.Audio?.FileId}" ?? ""
                })
                .ToList();

            await Clients.Caller.SendAsync("ReceiveUserMusiques", musiques);  // Envoyer uniquement à l'appelant
        }
 
    }
}
