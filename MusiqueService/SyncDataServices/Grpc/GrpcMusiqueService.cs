
using System.Threading.Tasks;
using AutoMapper;
using Grpc.Core;
using MusiqueService.Data ;   
using MusiqueService.Models ; 
using AutoMapper;


namespace MusiqueService.SyncDataServices.Grpc
{


    public  class GrpcMusiqueService : GrpcMusique.GrpcMusiqueBase
    {


        private readonly  IMusiqueRepo _repository  ; 
        private readonly IMapper  _mapper  ;


        public GrpcMusiqueService( IMusiqueRepo repository , IMapper mapper )
        {
            _repository = repository ; 
            _mapper = mapper  ; 
            
        }


        public override Task<MusiqueResponse> GetAllMusiques ( GetAllMusiquesRequest  resquest ,  ServerCallContext context  )
            {
                    var response  = new MusiqueResponse()  ; 

                    var musiques  = _repository.GetAllMusique()  ; 

                    foreach ( var mus in musiques) 
                    {
                        response.Musiques.Add(_mapper.Map<GrpcMusiqueModel>(mus)) ; 
                    }
                    return Task.FromResult(response) ;  
            }
        

        public override Task<GrpcMusiqueModel> GetMusiqueById  (GetMusiqueByIdRequest  resquest ,  ServerCallContext context )
            {

                var musique  =  _repository.GetMusiqueById(Guid.Parse(resquest.MusicId)) ; 

                var grpcMusique  = _mapper.Map<GrpcMusiqueModel>(musique) ; 

                return Task.FromResult(grpcMusique) ;  
                

            }


public override Task<ActionResponse> CreateMusique(CreateMusiqueResquest request, ServerCallContext context)
    {
        // implémentation : map request.Musique -> MusiqueModel, save, return ActionResponse
        
        var Musique = _mapper.Map<MusiqueModel>(request.Musique) ; 
         _repository.CreateMusique(Musique) ;
         _repository.SaveChanges()  ; 
        var actionResponse = new ActionResponse
        {
            Success = true,
            Message = "Musique ajoutée avec succès !"
        };



        return Task.FromResult(actionResponse) ;
    }
    


    public override Task<ActionResponse> DeleteMusique(DeleteMusiqueResquest request, ServerCallContext context)
        {
            // implémentation : _repository.Delete(request.MusiqueId), SaveChanges, return ActionResponse


             _repository.DeleteMusique(Guid.Parse(request.MusiqueId)) ; 

             _repository.SaveChanges()  ;
               var actionResponse = new ActionResponse
                {
                    Success = true,
                    Message = "Musique supprimée avec succès !"
                };

                return Task.FromResult(actionResponse) ;  
            }







    }



}