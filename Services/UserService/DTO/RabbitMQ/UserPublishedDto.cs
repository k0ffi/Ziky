using System;
namespace UserService.DTO.RabbitMQ
{
	public class UserPublishedDto
        { 
             public string Id { get; set; } = string.Empty; 
             public string Role { get; set; } = string.Empty; 
             public string Event { get; set; } = "User_Published";
        }
	
}

