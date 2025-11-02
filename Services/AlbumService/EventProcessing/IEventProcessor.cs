using AlbumService.Dtos ; 
using AlbumService.Models ; 


namespace AlbumService.EventProcessing 
{   
    public interface IEventProcessor
    {
        void ProcessEvent(string message);
    }
}