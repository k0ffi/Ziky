using AlbumService.Data;  
using AlbumService.Services;
using AlbumService.Models ;
using AlbumService.SyncDataServices.Grpc;
using Microsoft.EntityFrameworkCore;
using AlbumService.AsyncDataServices;  
using AlbumService.EventProcessing; 
using  AlbumService.Hubs ;
using AutoMapper;   
using Grpc.AspNetCore;
using Grpc.Reflection;
using Grpc.Reflection.V1Alpha;
using MongoDB.Bson;
using MongoDB.Driver;
using MongoDB.Bson.Serialization;
using MongoDB.Bson.Serialization.Serializers;

Console.WriteLine("--------------------------") ; 
Console.WriteLine(" ALBUM SERVICE  RUNNING  ") ; 
Console.WriteLine("--------------------------") ;

// Enregistre un serializer Guid standard pour les Ids 
BsonSerializer.RegisterSerializer(new GuidSerializer(GuidRepresentation.Standard));
var builder = WebApplication.CreateBuilder(args);

    //var connectionString = builder.Configuration.GetConnectionString("AlbumConn") ; 
    Console.WriteLine("--> Using Mongo Db");

    //builder.Services.AddDbContext<AppDbContext>(opt =>
    //    opt.UseSqlServer(connectionString));

        
builder.Services.Configure<AlbumStoreDatabaseSettings>(
builder.Configuration.GetSection("MongoDbSettings"));


// Ajouter les services nécessaires
builder.Services.AddControllers() // REST 
.AddJsonOptions(
        options => options.JsonSerializerOptions.PropertyNamingPolicy = null);
//builder.Services.AddGrpc() ; // Grpc 
//builder.Services.AddGrpcReflection();
builder.Services.AddSignalR();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHostedService<MessageBusSubscriber>();
builder.Services.AddSingleton<IEventProcessor, EventProcessor>(); 
builder.Services.AddSingleton<IMessageBusClient, MessageBusClient>();
builder.Services.AddSingleton<SignalRService>();
//builder.Services.AddScoped<IAlbumRepo, AlbumRepo>();
builder.Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());
builder.Services.AddSingleton<AlbumsService>();



var app = builder.Build();

// Configuration du pipeline HTTP
if (app.Environment.IsDevelopment())
{
    PrepaData.prepPopulation(app, false);
    app.UseSwagger();
    app.UseSwaggerUI();
}
else 
{
    PrepaData.prepPopulation(app, true);
}

app.MapControllers();
app.UseCors("AllowFront");
//app.MapGrpcService<GrpcAlbumService>()  ; 
//app.MapGrpcReflectionService();
//app.MapGet("/", ()=> "Service gRPC Album Acif  .... "); 
app.MapHub<AlbumHub>("/albumHub");
app.Run();
