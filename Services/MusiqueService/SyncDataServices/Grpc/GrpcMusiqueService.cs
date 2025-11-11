
using System.Threading.Tasks;
using AutoMapper;
using Grpc.Core;
using MusiqueService.Data ;  
using MusiqueService.Dtos; 
using MusiqueService.Models ; 
using MusiqueService.AsyncDataServices;
using AutoMapper;


namespace MusiqueService.SyncDataServices.Grpc
{


    public class GrpcMusiqueService : GrpcMusique.GrpcMusiqueBase
    {


        private readonly IMusiqueRepo _repository;
        private readonly IMapper _mapper;
        private readonly IMessageBusClient _messageBusClient;


        public GrpcMusiqueService(IMusiqueRepo repository, IMapper mapper, IMessageBusClient messageBusClient)

        {
            _repository = repository;
            _mapper = mapper;
            _messageBusClient = messageBusClient;
        }



        public override Task<MusiqueResponse> GetAllMusiques(GetAllMusiquesRequest resquest, ServerCallContext context)
        {
            var response = new MusiqueResponse();

            var musiques = _repository.GetAllMusique();

            foreach (var mus in musiques)
            {
                response.Musiques.Add(_mapper.Map<GrpcMusiqueModel>(mus));
            }
            return Task.FromResult(response);
        }

        public override Task<MusiqueResponse> GetAllMusiquesByUserId(GetAllMusiquesByUserIdRequest resquest, ServerCallContext context)
        {
            var response = new MusiqueResponse();

            var musiques = _repository.GetAllMusique()
                .Where(m => m.UserId == resquest.UserId);

            foreach (var mus in musiques)
            {
                response.Musiques.Add(_mapper.Map<GrpcMusiqueModel>(mus));
            }
            return Task.FromResult(response);
        }



        public override Task<GrpcMusiqueModel> GetMusiqueById(GetMusiqueByIdRequest resquest, ServerCallContext context)
        {

            var musique = _repository.GetMusiqueById(Guid.Parse(resquest.MusicId));

            var grpcMusique = _mapper.Map<GrpcMusiqueModel>(musique);

            return Task.FromResult(grpcMusique);


        }


        public override async Task<ActionResponse> CreateMusique(CreateMusiqueResquest request, ServerCallContext context)
        {
            var musique = _mapper.Map<MusiqueModel>(request.Musique);
            _repository.CreateMusique(musique);
            _repository.SaveChanges();

            var actionResponse = new ActionResponse
            {
                Success = true,
                Message = "Musique ajoutée avec succès !"
            };

            try
            {
                // Conversion pour l’envoi asynchrone
                var musiqueReadDto = _mapper.Map<MusiqueReadDto>(musique);
                var musiquePublishedDto = _mapper.Map<MusiquePublishedDto>(musiqueReadDto);
                musiquePublishedDto.Event = "Musique_Created_To_Album";

                // Envoi vers RabbitMQ
                _messageBusClient.PublishNewMusique(musiquePublishedDto);

                Console.WriteLine("--> Musique publiée sur RabbitMQ depuis GRPC !");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Impossible d'envoyer le message RabbitMQ : {ex.Message}");
            }

            return await Task.FromResult(actionResponse);
        }



        public override async Task<ActionResponse> DeleteMusique( DeleteMusiqueResquest request, ServerCallContext context)
        {
            var musiqueId = Guid.Parse(request.MusicId);
            _repository.DeleteMusique(musiqueId);
            _repository.SaveChanges();

            var actionResponse = new ActionResponse
            {
                Success = true,
                Message = $"Musique [{musiqueId}] supprimée avec succès !"
            };

            try
            {
                var musiqueDeletedDto = new MusiqueDeletedDto
                {
                    MusicId = musiqueId,
                    Event = "Musique_Deleted_To_Album"
                };

                _messageBusClient.PublishMusiqueDeleted(musiqueDeletedDto);
                Console.WriteLine("--> Musique supprimée publiée sur RabbitMQ depuis GRPC !");
            }

            catch (Exception ex)
            {
                Console.WriteLine($"--> Impossible d'envoyer le message RabbitMQ : {ex.Message}");
            }

            return await Task.FromResult(actionResponse);
        }

        public override async Task<ActionResponse> DeleteAllMusiquesByUserId(DeleteAllMusiquesByUserIdRequest request, ServerCallContext context)
        {
            var userId = request.UserId;
            var musiques = _repository.GetAllMusique().Where(m => m.UserId == userId).ToList();

            foreach (var musique in musiques)
            {
                _repository.DeleteMusique(musique.MusicId);
            }
            _repository.SaveChanges();

            var actionResponse = new ActionResponse
            {
                Success = true,
                Message = $"Musiques de l'utilisateur  [{userId}] supprimées avec succès !"
            }; 
            return await Task.FromResult(actionResponse);


        }
    }

}