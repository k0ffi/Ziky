
using MusiqueService.Dtos;
namespace MusiqueService.AsyncDataServices
{
    public interface IMessageBusClient
    {
        void PublishNewMusique(MusiquePublishedDto musiquePublishedDto);
        void PublishMusiqueDeleted(MusiqueDeletedDto musiqueDeletedDto); 
    }
}