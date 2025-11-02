
using UserService.Dtos;
namespace UserService.AsyncDataServices
{
    public interface IMessageBusClient
    {
        void PublishNewUsers(UserDTO userDto);
    }
}