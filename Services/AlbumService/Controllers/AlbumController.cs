using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AlbumService.Data;
using AlbumService.Dtos;
using AlbumService.Models;
using AlbumService.Services; 

namespace AlbumService.Controllers
{
     [Route("api/[controller]")]
     [ApiController]
    [Authorize] // écriture authentifiée ; les GET sont publics via [AllowAnonymous]
    public class AlbumController : ControllerBase
    {
       
        readonly IAlbumRepo _repository;
        readonly IMapper _mapper;   
        readonly ILogger<AlbumController> _logger; // After 
        private readonly  AlbumsService _albumService;
        
        /*
        public AlbumController(IAlbumRepo repository, IMapper mapper)
        {
            _repository = repository;
            _mapper = mapper;
        }
        */

        public AlbumController(AlbumsService  AlbumService) => 
            _albumService = AlbumService ;  



         // GET: api/album
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<List<AlbumModel>>> GetAll()
        {
            var albums = await _albumService.GetAsync();
            return Ok(albums);
        }

        // GET: api/album/{id}
        [HttpGet("{id:length(24)}")]
        [AllowAnonymous]
        public async Task<ActionResult<AlbumModel>> GetById(Guid id)
        {
            var album = await _albumService.GetAsync(id);

            if (album is null)
                return NotFound();

            return Ok(album);
        }

        // POST: api/album
        [HttpPost]
        public async Task<IActionResult> Create(AlbumModel newAlbum)
        {
            await _albumService.CreateAsync(newAlbum);
            return CreatedAtAction(nameof(GetById), new { id = newAlbum.Id }, newAlbum);
        }

        // PUT: api/album/{id}
        [HttpPut("{id:length(24)}")]
        public async Task<IActionResult> Update(Guid id, AlbumModel updatedAlbum)
        {
            var album = await _albumService.GetAsync(id);
            if (album is null)
                return NotFound();

            updatedAlbum.Id = album.Id;
            await _albumService.UpdateAsync(id, updatedAlbum);
            return NoContent();
        }

        // DELETE: api/album/{id}
        [HttpDelete("{id:length(24)}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var album = await _albumService.GetAsync(id);
            if (album is null)
                return NotFound();

            await _albumService.RemoveAsync(id);
            return NoContent();
        }
    }

}