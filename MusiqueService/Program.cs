using Microsoft.EntityFrameworkCore;
using MusiqueService.Data;
using MusiqueService.SyncDataService.Http;
using MusiqueService.AsyncDataServices;

var builder = WebApplication.CreateBuilder(args);

// Add services for controllers
builder.Services.AddControllers();

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


// Affiche la valeur de RabbitMQHost
Console.WriteLine($"Environment: {builder.Configuration["RabbitMQHost"]}");
 
// Configure DbContext based on environment
if (builder.Environment.IsProduction())
{
    var connectionString =
        "Server=mssql-clusterip-srv,1433;Initial Catalog=Musiquesdb;User ID=sa;Password=paSSw0rd;TrustServerCertificate=True;";

    Console.WriteLine("--> Using SqlServer Db");

    builder.Services.AddDbContext<AppDbContext>(opt =>
        opt.UseSqlServer(connectionString));
}
else
{
    Console.WriteLine("--> Using InMem Db");

    builder.Services.AddDbContext<AppDbContext>(opt =>
        opt.UseInMemoryDatabase("InMemDb"));
}
// Dependency Injection
services.AddHostedService<MessageBusSubscriber>();

builder.Services.AddScoped<IMusiqueRepo, MusiqueRepo>();

builder.Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());

// Add services for Album
builder.Services.AddHttpClient<IAlbumDataClient, HttpAlbumDataClient>();
builder.Services.AddScoped<IMessageBusClient, MessageBusClient>();

var app = builder.Build();




// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
   PrepaData.prepPopulation(app,false);
    app.UseSwagger();
    app.UseSwaggerUI();
}
else 
{
   PrepaData.prepPopulation(app,app.Environment.IsProduction());

}

// app.UseHttpsRedirection(); 

app.MapControllers();
app.Run();
