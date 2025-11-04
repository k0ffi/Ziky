
using UserService.DTO.RabbitMQ;
namespace UserService.AsyncDataServices
{
    public interface IMessageBusClient
    {
        void PublishNewUsers(UserPublishedDto userDto);
       // void PublishNewUserLogin( LoginResultDTO loginResultDto ) ;
    }
}