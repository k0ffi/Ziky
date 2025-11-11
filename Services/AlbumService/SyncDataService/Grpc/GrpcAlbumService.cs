
using Grpc.Core;
using AutoMapper;
using AlbumService.Models;
using AlbumService.Services ; 
using AlbumService.Dtos ; 
using AlbumService.AsyncDataServices ;
 

namespace AlbumService.SyncDataServices.Grpc{

 public class GrpcAlbumService : GrpcAlbum.GrpcAlbumBase

 {
    private readonly IMessageBusClient _messageBusClient;
    private readonly AlbumsService _albumsService ; 
    private readonly IMapper _mapper ; 

    public GrpcAlbumService(AlbumsService albumsService, IMapper mapper, IMessageBusClient messageBusClient)
    {
        _albumsService = albumsService;
        _mapper = mapper;
        _messageBusClient = messageBusClient;
    }





        //Récupérer tous les albums 
        public override async Task<AlbumResponse> GetAllAlbums(GetAllAlbumsRequest request, ServerCallContext context)
        {
            var response = new AlbumResponse();
            var albums = await _albumsService.GetAsync();

            foreach (var album in albums)
            {
                response.Albums.Add(_mapper.Map<GrpcAlbumModel>(album));
            }

            return response;
        }
        
        // Récupérer tous les albums par UserId

        public override async Task<AlbumResponse> GetAllAlbumsByUserId(GetAllAlbumsByUserIdRequest request, ServerCallContext context)
        {
            var response = new AlbumResponse();
            var albums = await _albumsService.GetAlbumsByUserIdAsync(request.UserId);

            foreach (var album in albums)
            {
                response.Albums.Add(_mapper.Map<GrpcAlbumModel>(album));
            }

            return response;
        }

        // Récupérer un album by ID 
        public override async Task<GrpcAlbumModel> GetAlbumById(GetAlbumByIdRequest request, ServerCallContext context)
        {
            if (!Guid.TryParse(request.AlbumId, out var albumGuid))
                throw new RpcException(new Status(StatusCode.InvalidArgument, "ID invalide"));

            var album = await _albumsService.GetAsync(albumGuid);

            if (album == null)
                throw new RpcException(new Status(StatusCode.NotFound, "Album introuvable"));

            return _mapper.Map<GrpcAlbumModel>(album);
        }

        // Créer un album ( post )
        public override async Task<ActionResponse> CreateAlbum(CreateAlbumRequest request, ServerCallContext context)
        {
            var album = _mapper.Map<AlbumModel>(request.Album);
            await _albumsService.CreateAsync(album);

            return new ActionResponse
            {
                Success = true,
                Message = "Album créé avec succès"
            };
        }

        //  Supprimer un album  delete 
        public override async Task<ActionResponse> DeleteAlbum(DeleteAlbumByIdRequest request, ServerCallContext context)
        {
            if (!Guid.TryParse(request.AlbumId, out var albumGuid))
                throw new RpcException(new Status(StatusCode.InvalidArgument, "ID invalide"));

            // Récupérer l’album avant suppression 
            var albumToDelete = await _albumsService.GetAsync(albumGuid);
            if (albumToDelete == null)
                throw new RpcException(new Status(StatusCode.NotFound, "Album non trouvé"));

            await _albumsService.RemoveAsync(albumGuid);

           
            // Construire le message à envoyer à RabbitMQ
            try
            {
                var albumDeletedDto = new AlbumDeletedDto
                {
                    AlbumId = albumGuid,
                    MusiqueIds = albumToDelete.MusiqueIds ?? new List<Guid>(),
                    Event = "Album_Deleted_To_Musique"
                };

                _messageBusClient.PublishAlbumDeleted(albumDeletedDto);
                Console.WriteLine("--> Événement 'Album_Deleted_To_Musique' envoyé sur RabbitMQ !");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Impossible d'envoyer le message RabbitMQ : {ex.Message}");
            }
              
            return new ActionResponse
            {
                Success = true,
                Message = "Album supprimé avec succès"
            };

        }
 



}

}