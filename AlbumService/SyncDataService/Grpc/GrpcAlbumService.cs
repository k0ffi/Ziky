
using Grpc.Core;
using AutoMapper;
using AlbumService.Models;
using AlbumService.Services ; 
 

namespace AlbumService.SyncDataServices.Grpc{

 public class GrpcAlbumService : GrpcAlbum.GrpcAlbumBase

 {
    private readonly AlbumsService _albumsService ; 
    private readonly IMapper _mapper ; 

    public GrpcAlbumService(AlbumsService albumsService ,IMapper mapper  ) 
    {
        _albumsService  = albumsService ; 
        _mapper = mapper  ; 
    }




            //Récupérer tous les albums 
        public override async Task< AlbumResponse> GetAllAlbums(GetAllAlbumsRequest request, ServerCallContext context)
        {
            var response = new AlbumResponse();
            var albums = await _albumsService.GetAsync();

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

            await _albumsService.RemoveAsync(albumGuid);

            return new ActionResponse
            {
                Success = true,
                Message = "Album supprimé avec succès"
            };
        }
 }



}