

using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using AlbumService.Data;
using AlbumService.Dtos;
using AlbumService.Models;

namespace AlbumService.Controllers
{
     [Route("api/[controller]")]
     [ApiController]
    public class AlbumController : ControllerBase
    {
       
        readonly IAlbumRepo _repository;
        readonly IMapper _mapper;   
        readonly ILogger<AlbumController> _logger; // After 
        public AlbumController(IAlbumRepo repository, IMapper mapper)
        {
            _repository = repository;
            _mapper = mapper;
        }


        [HttpGet]
        public ActionResult<IEnumerable<AlbumReadDto>> GetAllMusique()
        {
            var albumItems = _repository.GetAllAlbum();
            return Ok(_mapper.Map<IEnumerable<AlbumReadDto>>(albumItems));
        }


        [HttpGet("{id}", Name = "GetAlbumById")]
        public ActionResult<AlbumReadDto> GetAlbumById(int id)
        {
            var albumItem  = _repository.GetAlbumById(id);
            if (albumItem != null)
            {
                return Ok(_mapper.Map<AlbumReadDto>(albumItem));
            }
            return NotFound();
        }

        [HttpPost]
        public ActionResult<AlbumReadDto>CreateAlbum(AlbumWriteDto albumWriteDto)
        {
            var albumModel = _mapper.Map<AlbumModel>(albumWriteDto);
            _repository.CreateAlbum(albumModel);
            _repository.SaveChanges();

            var albumReadDto = _mapper.Map<AlbumReadDto>(albumModel);

            return CreatedAtRoute(nameof(GetAlbumById), new { Id = albumReadDto.Id }, albumReadDto);
        }
       
    }

}