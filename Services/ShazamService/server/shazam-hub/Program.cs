using ShazamHubNamespace;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// SignalR
builder.Services.AddSignalR();

var app = builder.Build();

app.UseCors("AllowAll");
app.UseRouting();

app.MapHub<ShazamHub>("/shazamHub");

app.MapGet("/", () => "ShazamHub running");

// Force port 9870
app.Urls.Clear();
app.Urls.Add("http://+:9870");

app.Run();
