using AutoMapper;
using AlbumService.Dtos;
using AlbumService.Models;


namespace AlbumService.Profiles
{
   
    public class AlbumProfile : Profile
    {
        public AlbumProfile()
        {
            // Source -> Target ( read operations)
            CreateMap<AlbumModel, AlbumReadDto>();
            // Reverse mapping for write operations 
            // Target -> source ( write operations)
            CreateMap<AlbumWriteDto, AlbumModel>();
            
            CreateMap<AlbumModel,AlbumPublishedDto>() ; 
        }
    }
}