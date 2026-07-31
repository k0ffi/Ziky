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
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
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

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGrpcService<GrpcAlbumService>();
app.MapGrpcReflectionService();

//  SignalR hub
app.MapHub<AlbumHub>("/albumHub");

app.Run();
