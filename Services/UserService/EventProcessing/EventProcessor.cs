using System;
using System.Text.Json;
using AutoMapper;
using UserService.DTO.Identity;
using UserService.Models.Identity;
using Microsoft.Extensions.DependencyInjection;
using UserService.AsyncDataServices ; 



namespace UserService.EventProcessing
{
        public class EventProcessor : IEventProcessor
        {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly IMapper _mapper;
        private readonly IMessageBusClient _messageBusClient;


            public EventProcessor(IServiceScopeFactory scopeFactory,
             IMapper mapper,
             IMessageBusClient messageBusClient
             )
            {
                _scopeFactory = scopeFactory;
                _mapper = mapper;
                _messageBusClient =  messageBusClient ;  
            }

            public void ProcessEvent(string message)
            {
                var eventType = DetermineEvent(message);

                switch (eventType)
                {
                    case EventType.MusiquePublished:
                        // ??
                        break;
                    default:
                        break;
                }
            }
/*
            private EventType DetermineEvent(string notifcationMessage)
            {
                Console.WriteLine("--> Determining Event");

                var eventType = JsonSerializer.Deserialize<??>(notifcationMessage);

                switch (eventType.Event)
                {
                    case "??":
                        Console.WriteLine("--> ?? Event Detected");
                        return EventType.MusiquePublished;
                    default:
                        Console.WriteLine("--> Could not determine the event type");
                        return EventType.Undetermined;
                }
            }
*/

        enum EventType
        {
            MusiquePublished,
            Undetermined
        }


        }
}