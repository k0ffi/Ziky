using AutoMapper;
using MusiqueService.Dtos;
using MusiqueService.Models;


namespace MusiqueService.Profiles
{
   
    public class MusiqueProfile : Profile
    {
        public MusiqueProfile()
        {
            // Source -> Target ( read operations)
            CreateMap<MusiqueModel, MusiqueReadDto>();
            // Reverse mapping for write operations 
            // Target -> source ( write operations)
            CreateMap<MusiqueWriteDto, MusiqueModel>();

            CreateMap<MusiqueReadDto, MusiquePublishedDto>();
        }
    }
}