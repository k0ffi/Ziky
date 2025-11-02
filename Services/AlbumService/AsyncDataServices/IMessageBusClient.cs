
using AlbumService.Dtos ; 


namespace AlbumService.AsyncDataServices
{
    public interface IMessageBusClient
    {
        void PublishNewAlbum(AlbumPublishedDto albumPublishedDto);
        void PublishAlbumDeleted(AlbumDeletedDto albumDeletedDto);
    }
}