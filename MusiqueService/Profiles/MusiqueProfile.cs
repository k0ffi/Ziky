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
            CreateMap<MusiqueWriteDto, MusiqueModel>()
            .ForMember(dest => dest.Audio, opt => opt.MapFrom(src => src.Audio))
            .ForMember(dest => dest.Cover, opt => opt.MapFrom(src => src.Cover));

            // ReadDto -> PublishedDto (par ex. pour RabbitMQ ou Kafka)
            CreateMap<MusiqueModel, MusiquePublishedDto>();

            CreateMap<MusiqueReadDto, MusiquePublishedDto>();
            CreateMap<FileInfoDto, FileInfoDto>();
        }
    }


}