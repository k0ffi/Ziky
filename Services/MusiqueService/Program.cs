using Microsoft.EntityFrameworkCore;
using MusiqueService.Data;
using MusiqueService.SyncDataServices.Http;
using MusiqueService.SyncDataServices.Grpc ; 
using MusiqueService.AsyncDataServices;
using MusiqueService.EventProcessing;   
using MusiqueService.Hubs; 
using MusiqueService;  
using Grpc.AspNetCore;
using Grpc.Reflection;
using Grpc.Reflection.V1Alpha;
using GrpcFront ;  



Console.WriteLine("--------------------------") ; 
Console.WriteLine(" MUSIQUE SERVICE  RUNNING  ") ; 
Console.WriteLine("--------------------------") ;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFront", policy =>
    {
        policy.WithOrigins(
                "http://localhost:3000",
                "http://localhost:80",
                "http://localhost"
              )
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});


builder.Services.AddSignalR();
// Add services for controllers
builder.Services.AddControllers();
builder.Services.AddGrpc();
builder.Services.AddGrpcReflection();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

 
// Configure DbContext based on environment
//if (builder.Environment.IsProduction())
//{
    var connectionString = builder.Configuration.GetConnectionString("MusiquesConn") ; 
    Console.WriteLine("--> Using SqlServer Db");

    builder.Services.AddDbContext<AppDbContext>(opt =>
        opt.UseSqlServer(connectionString));
//}
//else
//{
  //  Console.WriteLine("--> Using InMem Db");

   // builder.Services.AddDbContext<AppDbContext>(opt =>
 //       opt.UseInMemoryDatabase("InMemDb"));
//}

// Dependency Injection
builder.Services.AddHostedService<MessageBusSubscriber>();
builder.Services.AddScoped<IMusiqueRepo, MusiqueRepo>();
builder.Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());

// Add services for Album & RabbitMQ EventProcessor
builder.Services.AddSingleton<IEventProcessor, EventProcessor>(); // EventProcessor OK
builder.Services.AddHttpClient<IAlbumDataClient, HttpAlbumDataClient>();
builder.Services.AddSingleton<IMessageBusClient, MessageBusClient>();
builder.Services.AddSingleton<SignalRService>();



var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    PrepaData.prepPopulation(app, true);
    app.UseSwagger();
    app.UseSwaggerUI();
}
else 
{
    PrepaData.prepPopulation(app, app.Environment.IsProduction());
}

// app.UseHttpsRedirection(); 

app.MapControllers();
app.MapGrpcService<GrpcMusiqueService>();
app.MapGrpcReflectionService();
app.UseCors("AllowFront");

app.MapHub<MusiqueHub>("/musiqueHub");
app.Run();

