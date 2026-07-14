using AlbumService.SyncDataServices.Grpc;
using AlbumService.Data;
using AlbumService.Services;
using AlbumService.Models;
using AlbumService.SyncDataServices.Grpc;
using Microsoft.EntityFrameworkCore;
using AlbumService.AsyncDataServices;
using AlbumService.EventProcessing;
using AlbumService.Hubs;
using AutoMapper;
using MongoDB.Bson;
using MongoDB.Driver;
using MongoDB.Bson.Serialization;
using MongoDB.Bson.Serialization.Serializers;

Console.WriteLine("--------------------------");
Console.WriteLine(" ALBUM SERVICE RUNNING ");
Console.WriteLine("--------------------------");

// Mongo Guid serializer
BsonSerializer.RegisterSerializer(new GuidSerializer(GuidRepresentation.Standard));

var builder = WebApplication.CreateBuilder(args);

// CORS – obligatoire pour SignalR + React
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFront", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:3000",
                "http://localhost:80",
                "http://localhost"
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();                   // indispensable pour SignalR
    });
});

// MongoDB
builder.Services.Configure<AlbumStoreDatabaseSettings>(
    builder.Configuration.GetSection("MongoDbSettings")
);

// MVC / JSON
builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.PropertyNamingPolicy = null
    );

// SignalR
builder.Services.AddSignalR();
builder.Services.AddGrpc();
builder.Services.AddGrpcReflection();

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// RabbitMQ + Event bus
//builder.Services.AddHostedService<MessageBusSubscriber>();
builder.Services.AddSingleton<IEventProcessor, EventProcessor>();
builder.Services.AddSingleton<IMessageBusClient, MessageBusClient>();

// SignalR service interne
builder.Services.AddSingleton<SignalRService>();

// Albums mongo service
builder.Services.AddSingleton<AlbumsService>();

// AutoMapper
builder.Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());

var app = builder.Build();

// --- HTTP PIPELINE ---
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    //PrepaData.prepPopulation(app, false);
}
else
{
    PrepaData.prepPopulation(app, true);
}

// CORS 
app.UseCors("AllowFront");

app.MapControllers();
app.MapGrpcService<GrpcAlbumService>();
app.MapGrpcReflectionService();

//  SignalR hub
app.MapHub<AlbumHub>("/albumHub");

app.Run();
