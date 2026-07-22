using Microsoft.AspNetCore.Mvc;
using PharmacyApi.Models;
using PharmacyApi.Services;

namespace PharmacyApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Produces("application/json")]
    public class MedicinesController : ControllerBase
    {
        private readonly IMedicineService _service;
        private readonly ILogger<MedicinesController> _logger;

        public MedicinesController(IMedicineService service, ILogger<MedicinesController> logger)
        {
            _service = service;
            _logger = logger;
        }

        /// <summary>
        /// Returns all medicines, or filters by name/brand when a search query is supplied.
        /// GET /api/medicines?search=paracetamol
        /// </summary>
        [HttpGet]
        [ProducesResponseType(typeof(IEnumerable<MedicineResponseDto>), StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<MedicineResponseDto>>> GetAll([FromQuery] string? search)
        {
            var medicines = await _service.SearchAsync(search);
            return Ok(medicines.Select(MedicineResponseDto.FromEntity));
        }

        /// <summary>
        /// GET /api/medicines/5
        /// </summary>
        [HttpGet("{id:int}")]
        [ProducesResponseType(typeof(MedicineResponseDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<MedicineResponseDto>> GetById(int id)
        {
            var medicine = await _service.GetByIdAsync(id);
            if (medicine is null)
            {
                return NotFound(new { message = $"Medicine with id {id} was not found." });
            }
            return Ok(MedicineResponseDto.FromEntity(medicine));
        }

        /// <summary>
        /// POST /api/medicines
        /// </summary>
        [HttpPost]
        [ProducesResponseType(typeof(MedicineResponseDto), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<MedicineResponseDto>> Create([FromBody] MedicineUpsertDto dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            var created = await _service.AddAsync(dto);
            var response = MedicineResponseDto.FromEntity(created);
            _logger.LogInformation("Created medicine {Id} - {FullName}", created.Id, created.FullName);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, response);
        }

        /// <summary>
        /// PUT /api/medicines/5
        /// </summary>
        [HttpPut("{id:int}")]
        [ProducesResponseType(typeof(MedicineResponseDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<MedicineResponseDto>> Update(int id, [FromBody] MedicineUpsertDto dto)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            var updated = await _service.UpdateAsync(id, dto);
            if (updated is null)
            {
                return NotFound(new { message = $"Medicine with id {id} was not found." });
            }
            return Ok(MedicineResponseDto.FromEntity(updated));
        }

        /// <summary>
        /// DELETE /api/medicines/5
        /// </summary>
        [HttpDelete("{id:int}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted)
            {
                return NotFound(new { message = $"Medicine with id {id} was not found." });
            }
            return NoContent();
        }
    }
}
