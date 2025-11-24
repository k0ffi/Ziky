using ShazamHubNamespace;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSignalR();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
    {
        policy.WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173"
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();  
    });
});

var app = builder.Build();

app.UseCors("AllowReact");

app.UseRouting();

app.MapHub<ShazamHub>("/shazamHub");

// Test endpoint
app.MapGet("/", () => "ShazamHub running");

// Permet Docker/local
app.Urls.Add("http://+:80");

app.Run();
