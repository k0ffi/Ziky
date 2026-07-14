
using UserService.DTO.Identity;
namespace UserService.AsyncDataServices
{
    public interface IMessageBusClient
    {
        void PublishNewUsers(UserDTO userDto);
    }
}