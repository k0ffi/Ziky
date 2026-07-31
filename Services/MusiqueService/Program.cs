using Microsoft.EntityFrameworkCore;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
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

// 🔐 Authentification JWT (même secret que UserService, injecté via env)
var jwtSecret = Environment.GetEnvironmentVariable("JWT_SECRET")
    ?? throw new InvalidOperationException("JWT_SECRET manquant : définissez la variable d'environnement.");
var jwtIssuer = Environment.GetEnvironmentVariable("JWT_ISSUER") ?? "ripostify-userservice";
var jwtAudience = Environment.GetEnvironmentVariable("JWT_AUDIENCE") ?? "ripostify-clients";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opts =>
    {
        opts.RequireHttpsMetadata = false; // TODO: true quand TLS actif
        opts.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ClockSkew = TimeSpan.FromMinutes(1),
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
        };
    });
builder.Services.AddAuthorization();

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

app.UseCors("AllowFront");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGrpcService<GrpcMusiqueService>();
app.MapGrpcReflectionService();

app.MapHub<MusiqueHub>("/musiqueHub");
app.Run();

