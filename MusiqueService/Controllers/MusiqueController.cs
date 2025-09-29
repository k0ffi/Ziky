

using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using MusiqueService.Data;
using MusiqueService.Dtos;
using MusiqueService.Models;
using MusiqueService.SyncDataService.Http;
using MusiqueService.AsyncDataServices;
namespace MusiqueService.Controllers
{
     [Route("api/[controller]")]
     [ApiController]
    public class MusiqueController : ControllerBase
    {
       
        readonly IMusiqueRepo _repository;
        readonly IMapper _mapper;   
        readonly IAlbumDataClient  _albumDataClient; 
        readonly ILogger<MusiqueController> _logger; // After
        readonly IMessageBusClient _messageBusClient;
        public MusiqueController(IMusiqueRepo repository,
        IMapper mapper,

        IAlbumDataClient albumDataClient,
        IMessageBusClient messageBusClient)
        {
            _repository = repository;
            _mapper = mapper;
            _albumDataClient = albumDataClient;
            // _logger = logger; // After
            _messageBusClient = messageBusClient; 
        }


        [HttpGet]
        public ActionResult<IEnumerable<MusiqueReadDto>> GetAllMusique()
        {
            var musiqueItems = _repository.GetAllMusique();
            return Ok(_mapper.Map<IEnumerable<MusiqueReadDto>>(musiqueItems));
        }


        [HttpGet("{id}", Name = "GetMusiqueById")]
        public ActionResult<MusiqueReadDto> GetMusiqueById(int id)
        {
            var musiqueItem  = _repository.GetMusiqueById(id);
            if (musiqueItem != null)
            {
                return Ok(_mapper.Map<MusiqueReadDto>(musiqueItem));
            }
            return NotFound();
        }

        [HttpPost]
        public async Task<ActionResult<MusiqueReadDto>> CreateMusiqueAsync(MusiqueWriteDto musiqueWriteDto)
        {
            var musiqueModel = _mapper.Map<MusiqueModel>(musiqueWriteDto);
            _repository.CreateMusique(musiqueModel);
            _repository.SaveChanges();

            var musiqueReadDto = _mapper.Map<MusiqueReadDto>(musiqueModel);

            // send sync message
            /*
            try
            {
                await _albumDataClient.SendMusiqueToAlbum(musiqueReadDto);
            }
            catch (Exception ex)
            {
                
                Console.WriteLine("--> Could not send synchronously:" + ex.Message);
            }*/

            // send async message
            try
            {
                var musiquePublishedDto = _mapper.Map<MusiquePublishedDto>(musiqueReadDto);

                musiquePublishedDto.Event = "Musique_Published"; 
                _messageBusClient.PublishNewMusique(musiquePublishedDto); 
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Could not send asynchronously : {ex.Message}");
            }

            // publish to message bus

            return CreatedAtRoute(nameof(GetMusiqueById), new { Id = musiqueReadDto.Id }, musiqueReadDto);
        }
       
    }

}