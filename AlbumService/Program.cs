using AlbumService.Data;  
using AlbumService.Services;
using AlbumService.Models ;
using AlbumService.SyncDataServices.Grpc;
using Microsoft.EntityFrameworkCore;
using AlbumService.AsyncDataServices;  
using AlbumService.EventProcessing; 
using AutoMapper;   
using Grpc.AspNetCore;

Console.WriteLine("--------------------------") ; 
Console.WriteLine(" ALBUM SERVICE  RUNNING  ") ; 
Console.WriteLine("--------------------------") ;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddGrpc() ; 


    //var connectionString = builder.Configuration.GetConnectionString("AlbumConn") ; 
    Console.WriteLine("--> Using Mongo Db");

    //builder.Services.AddDbContext<AppDbContext>(opt =>
    //    opt.UseSqlServer(connectionString));

        
builder.Services.Configure<AlbumStoreDatabaseSettings>(
builder.Configuration.GetSection("MongoDbSettings"));


// Ajouter les services nécessaires
builder.Services.AddControllers()
.AddJsonOptions(
        options => options.JsonSerializerOptions.PropertyNamingPolicy = null);


builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHostedService<MessageBusSubscriber>();
builder.Services.AddSingleton<IEventProcessor, EventProcessor>(); 
builder.Services.AddScoped<IMessageBusClient, MessageBusClient>();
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
app.MapGrpcService<GrpcAlbumService>()  ; 
app.MapGet("/protos/Albums.Protos", ()=> "Service gRPC Album Acif  .... "); 
app.Run();
