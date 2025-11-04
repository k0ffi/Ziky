using System;

namespace UserService.DTO.RabbitMQ
{
    public class LoginResultDTO
    {
        // === TOKEN INFO ===
        public string Token { get; set; } = null!;
        public string RefreshToken { get; set; } = null!;
        public DateTime TokenExpiration { get; set; }

        // === USER INFO ===
        public string Id { get; set; } = null!;
        public string Username { get; set; } = null!;
        public string Email { get; set; } = null!;
        public DateTime CreateDate { get; set; }
    }
}
 
 