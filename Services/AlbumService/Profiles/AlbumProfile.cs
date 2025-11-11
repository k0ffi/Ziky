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

             CreateMap<AlbumModel, GrpcAlbumModel>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Id.ToString()))
                .ForMember(dest => dest.UserId, opt => opt.MapFrom(src => src.UserId ?? string.Empty))
                .ForMember(dest => dest.Titre, opt => opt.MapFrom(src => src.Titre))
                .ForMember(dest => dest.Artiste, opt => opt.MapFrom(src => src.Artiste))
                .ForMember(dest => dest.Genre, opt => opt.MapFrom(src => src.Genre))
                .ForMember(dest => dest.DateSortie, opt => opt.MapFrom(src => src.DateSortie.ToString("yyyy-MM-dd")))
                .ForMember(dest => dest.MusiqueIds, opt => opt.MapFrom(src => src.MusiqueIds.Select(id => id.ToString())));

            CreateMap<GrpcAlbumModel, AlbumModel>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => Guid.Parse(src.Id)))
                .ForMember(dest => dest.UserId, opt => opt.MapFrom(src => src.UserId))
                .ForMember(dest => dest.Titre, opt => opt.MapFrom(src => src.Titre))
                .ForMember(dest => dest.Artiste, opt => opt.MapFrom(src => src.Artiste))
                .ForMember(dest => dest.Genre, opt => opt.MapFrom(src => src.Genre))
                .ForMember(dest => dest.DateSortie, opt => opt.MapFrom(src => DateTime.Parse(src.DateSortie)))
                .ForMember(dest => dest.MusiqueIds, opt => opt.MapFrom(src => src.MusiqueIds.Select(Guid.Parse).ToList()));
        }
    }
}