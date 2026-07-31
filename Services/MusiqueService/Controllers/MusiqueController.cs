using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MusiqueService.Data;
using MusiqueService.Dtos;
using MusiqueService.Models;
using MusiqueService.SyncDataServices.Http;
using MusiqueService.AsyncDataServices;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MusiqueService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // écriture authentifiée ; les GET sont publics via [AllowAnonymous]
    public class MusiqueController : ControllerBase
    {
        private readonly IMusiqueRepo _repository;
        private readonly IMapper _mapper;
        private readonly IAlbumDataClient _albumDataClient;
        private readonly IMessageBusClient _messageBusClient;

        public MusiqueController(
            IMusiqueRepo repository,
            IMapper mapper,
            IAlbumDataClient albumDataClient,
            IMessageBusClient messageBusClient)
        {
            _repository = repository;
            _mapper = mapper;
            _albumDataClient = albumDataClient;
            _messageBusClient = messageBusClient;
        }

        // GET: api/Musique
        [HttpGet]
        [AllowAnonymous]
        public ActionResult<IEnumerable<MusiqueReadDto>> GetAllMusique()
        {
            var musiqueItems = _repository.GetAllMusique();
            return Ok(_mapper.Map<IEnumerable<MusiqueReadDto>>(musiqueItems));
        }

        // GET: api/Musique/{id}
        [HttpGet("{id}", Name = "GetMusiqueById")]
        [AllowAnonymous]
        public ActionResult<MusiqueReadDto> GetMusiqueById(Guid id)
        {
            var musiqueItem = _repository.GetMusiqueById(id);
            if (musiqueItem != null)
            {
                return Ok(_mapper.Map<MusiqueReadDto>(musiqueItem));
            }
            return NotFound();
        }

        // POST: api/Musique
        [HttpPost]
        public async Task<ActionResult<MusiqueReadDto>> CreateMusiqueAsync(MusiqueWriteDto musiqueWriteDto)
        {
            // Mapping DTO -> Model
            var musiqueModel = _mapper.Map<MusiqueModel>(musiqueWriteDto);

            _repository.CreateMusique(musiqueModel);
            _repository.SaveChanges();

            // Mapping Model -> ReadDto
            var musiqueReadDto = _mapper.Map<MusiqueReadDto>(musiqueModel);

            // Envoi asynchrone vers RabbitMQ
            try
            {
                var musiquePublishedDto = _mapper.Map<MusiquePublishedDto>(musiqueReadDto);
                musiquePublishedDto.Event = "Album_Published_From_Musique";
                _messageBusClient.PublishNewMusique(musiquePublishedDto);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"--> Could not send asynchronously: {ex.Message}");
            }

            return CreatedAtRoute(nameof(GetMusiqueById), new { id = musiqueReadDto.MusicId }, musiqueReadDto);
        }
    }
}
