using AlbumService.Data;  
using Microsoft.EntityFrameworkCore;

using AutoMapper;   
var builder = WebApplication.CreateBuilder(args);



builder.Services.AddControllers(); 
// Add services to the container.
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddScoped<IAlbumRepo, AlbumRepo>();
builder.Services.AddDbContext<AppDbContext>(options => options.UseInMemoryDatabase("AlbumDb"));
builder.Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());


var app = builder.Build();
PrepaData.prepPopulation(app);
// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
// app.UseHttpsRedirection();
app.MapControllers();
app.Run();

