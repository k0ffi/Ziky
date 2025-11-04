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

            // Model -> PublishedDto (par ex. pour RabbitMQ ou Kafka)
            CreateMap<MusiqueModel, MusiquePublishedDto>();

            CreateMap<MusiqueReadDto, MusiquePublishedDto>();
            CreateMap< MusiquePublishedDto , MusiqueReadDto>();
            CreateMap<MusiquePublishedDto, MusiqueModel >();
            CreateMap<FileInfoDto, FileInfoDto>();

            CreateMap<FileInfoDto, FileInfoGrpc>() 
             .ForMember(dest => dest.FileId, opt => opt.MapFrom(src => src.FileId) ) 
             .ForMember(dest => dest.Type , opt  => opt.MapFrom(src => src.Type))
             .ForMember(dest => dest.Path, opt => opt.MapFrom(src => src.Path))
             .ForMember(dest => dest.Filename, opt => opt.MapFrom(src => src.Filename)) ;


            CreateMap<MusiqueModel, GrpcMusiqueModel>()
                     .ForMember(dest => dest.MusicId, opt => opt.MapFrom(src => src.MusicId))
                     .ForMember(dest => dest.Titre, opt => opt.MapFrom(src => src.Titre))
                     .ForMember(dest => dest.Artiste, opt => opt.MapFrom(src => src.Artiste))
                     .ForMember(dest => dest.Album, opt => opt.MapFrom(src => src.Album))
                     .ForMember(dest => dest.AlbumId, opt => opt.MapFrom(src => src.AlbumId))
                     .ForMember(dest => dest.Genre, opt => opt.MapFrom(src => src.Genre))
                     .ForMember(dest => dest.Duree, opt => opt.MapFrom(src => src.Duree))
                     .ForMember(dest => dest.DateSortie, opt => opt.MapFrom(src => src.DateSortie))
                     .ForMember(dest => dest.AudioId, opt => opt.MapFrom(src => src.AudioId))
                     .ForMember(dest => dest.CoverId, opt => opt.MapFrom(src => src.CoverId))
                     .ForMember(dest => dest.Audio, opt => opt.MapFrom(src => src.Audio))
                     .ForMember(dest => dest.Cover, opt => opt.MapFrom(src => src.Cover))
                     .ForMember(dest => dest.UserId, opt => opt.MapFrom ( src => src.UserId))
                     .ForMember(dest => dest.Username, opt => opt.MapFrom ( src => src.Username))
                     .ForMember(dest => dest.Role, opt => opt.MapFrom ( src => src.Role)) ;

            CreateMap<GrpcMusiqueModel, MusiqueModel>()
            .ForMember(dest => dest.MusicId, opt => opt.MapFrom(src => Guid.Parse(src.MusicId)))
            .ForMember(dest => dest.Titre, opt => opt.MapFrom(src => src.Titre))
            .ForMember(dest => dest.Artiste, opt => opt.MapFrom(src => src.Artiste))
            .ForMember(dest => dest.Album, opt => opt.MapFrom(src => src.Album))
            .ForMember(dest => dest.AlbumId, opt => opt.MapFrom(src => Guid.Parse(src.AlbumId)))
            .ForMember(dest => dest.Genre, opt => opt.MapFrom(src => src.Genre))
            .ForMember(dest => dest.Duree, opt => opt.MapFrom(src => src.Duree))
            .ForMember(dest => dest.DateSortie, opt => opt.MapFrom(src => DateTime.Parse(src.DateSortie)))
            .ForMember(dest => dest.AudioId, opt => opt.MapFrom(src => Guid.Parse(src.AudioId)))
            .ForMember(dest => dest.CoverId, opt => opt.MapFrom(src => Guid.Parse(src.CoverId)))
            .ForMember(dest => dest.Audio, opt => opt.MapFrom(src => src.Audio))
            .ForMember(dest => dest.Cover, opt => opt.MapFrom(src => src.Cover))
            .ForMember(dest => dest.UserId, opt => opt.MapFrom ( src => src.UserId))
            .ForMember(dest => dest.Username, opt => opt.MapFrom ( src => src.Username))
            .ForMember(dest => dest.Role, opt => opt.MapFrom ( src => src.Role)) ;



            CreateMap<FileInfoGrpc, FileInfoDto>()
            .ForMember(dest => dest.FileId, opt => opt.MapFrom(src => Guid.Parse(src.FileId)))
            .ForMember(dest => dest.Type, opt => opt.MapFrom(src => src.Type))
            .ForMember(dest => dest.Path, opt => opt.MapFrom(src => src.Path))
            .ForMember(dest => dest.Filename, opt => opt.MapFrom(src => src.Filename));


        }
    }


}