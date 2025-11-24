using ShazamHubNamespace;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

// Ajouter SignalR
builder.Services.AddSignalR();

// Autoriser CORS pour React Native / toute origine
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowAnyOrigin();
    });
});

var app = builder.Build();

// Activer CORS
app.UseCors();

// Routing
app.UseRouting();

// Map Hub SignalR
app.MapHub<ShazamHub>("/shazamHub");

// Simple endpoint pour test
app.MapGet("/", () => "ShazamHub running");

// Écouter toutes les interfaces pour Docker / réseau local
app.Urls.Add("http://+:80");

app.Run();
