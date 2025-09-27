using Microsoft.EntityFrameworkCore;
using MusiqueService.Data; 
using MusiqueService.SyncDataService.Http;
var builder = WebApplication.CreateBuilder(args);


//Add services for controllers
builder.Services.AddControllers();
// Add services to the container.
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
 
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

//builder.Services.AddDbContext<AppDbContext>(options =>
//    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IMusiqueRepo, MusiqueRepo>();
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseInMemoryDatabase("MusiqueDb"));
builder.Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies()) ; 
// Ajout des services pour Album
builder.Services.AddHttpClient<IAlbumDataClient, HttpAlbumDataClient>();

    
var app = builder.Build();
PrepaData.prepPopulation(app);
// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection(); 

app.MapControllers();
app.Run();


