using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using ShazamHubNamespace;

var builder = WebApplication.CreateBuilder(args);

// 1️⃣ Add CORS with explicit policy
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy
            .AllowAnyOrigin()     // ⚠️ WebSocket OK
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

// 2️⃣ Add SignalR
builder.Services.AddSignalR();

var app = builder.Build();

// 3️⃣ APPLY CORS BEFORE ROUTING + BEFORE SignalR
app.UseCors("AllowAll");

app.UseRouting();

// 4️⃣ Map the hub
app.MapHub<ShazamHub>("/shazamHub")
   .RequireCors("AllowAll");

// 5️⃣ Test endpoint
app.MapGet("/", () => "ShazamHub running")
   .RequireCors("AllowAll");

// 6️⃣ Bind to correct port
app.Urls.Add("http://+:9870");

app.Run();
