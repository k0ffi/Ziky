
using Microsoft.EntityFrameworkCore.ChangeTracking;
using RabbitMQ.Client;
using System.Text;
using System.Text.Json;
using MusiqueService.Dtos;


namespace MusiqueService.AsyncDataServices
{
    public class MessageBusClient : IMessageBusClient
    {

        private readonly IConfiguration _configuration;
        private readonly IConnection _connection;
        private readonly IModel _channel;
        public MessageBusClient(IConfiguration configuration)
        {
            _configuration = configuration;
            var factory = new ConnectionFactory()
            {
                HostName = _configuration["RabbitMQHost"],
                Port = int.Parse(_configuration["RabbitMQPort"]),
                UserName = _configuration["RabbitMQUsername"] ?? "guest",
                Password = _configuration["RabbitMQPassword"] ?? "guest"
            };
            Console.WriteLine($"--> HostName "+ _configuration["RabbitMQHost"]) ; 
            try
            {
                _connection = factory.CreateConnection();
                _channel = _connection.CreateModel();
                _channel.ExchangeDeclare(exchange: "trigger", type: ExchangeType.Fanout);

                _connection.ConnectionShutdown += RabbitMQ_ConnectionShutdown;

                Console.WriteLine("RabbitMQ connection to Message Bus  ");

                Console.WriteLine("--> Connected to Message Bus");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Could not connect to the Message Bus: {ex.Message}");
            }
        }

        private void RabbitMQ_ConnectionShutdown(object? sender, ShutdownEventArgs e)
        {
            Console.WriteLine("--> RabbitMQ Connection Shutdown");
        }

        public void PublishNewMusique(MusiquePublishedDto musiquePublishedDto)
        {
            var message = JsonSerializer.Serialize(musiquePublishedDto);

            if (_connection.IsOpen)
            {
                Console.WriteLine("--> RabbitMQ Connection Open, sending message...");
                SendMessage(message);
            }
            else
            {
                Console.WriteLine("--> RabbitMQ Connection Closed, not sending");
            }

        }

        public void PublishMusiqueDeleted( MusiqueDeletedDto musiqueDeletedDto)
        {
            var message = JsonSerializer.Serialize(musiqueDeletedDto); 
            
               if (_connection.IsOpen)
            {
                Console.WriteLine("--> RabbitMQ Connection Open, sending message...");
                SendMessage(message);
            }
            else
            {
                Console.WriteLine("--> RabbitMQ Connection Closed, not sending");
            }
        }

        private void SendMessage(string message)
        {
            var body = Encoding.UTF8.GetBytes(message);

            _channel.BasicPublish(exchange: "trigger",
                                 routingKey: "",
                                 basicProperties: null,
                                 body: body);
            Console.WriteLine($"--> We have sent {message}");

        }
        public void Dispose()
        {
            Console.WriteLine("MessageBus Disposed");
            if (_channel.IsOpen)
            {
                _channel.Close();
                _connection.Close();
            }
        }
    }
}