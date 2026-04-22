using Microsoft.AspNetCore.Mvc;
using VoteService.Models;
using VoteService.Repositories;

namespace VoteService.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VoteItemsController : ControllerBase
    {
        private readonly IVoteItemRepository _repository;
        public VoteItemsController(IVoteItemRepository repository) => _repository = repository;

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _repository.GetAllAsync());

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, UpdateVoteItemDto dto)
        {
            // 1.資料驗證(不可為空、不可只含空格、最多 200 字)
            if (string.IsNullOrWhiteSpace(dto.Name))
            {
                return BadRequest(new ErrorResponse
                {
                    Error = new ErrorDetail { Code = "VALIDATION_ERROR", Message = "項目名稱不能為空或只包含空格。" }
                });
            }

            if (dto.Name.Length > 200)
            {
                return BadRequest(new ErrorResponse
                {
                    Error = new ErrorDetail { Code = "VALIDATION_ERROR", Message = "項目名稱最多 200 字。" }
                });
            }

            var item = await _repository.GetByIdAsync(id);
            if (item == null)
            {
                return NotFound(new ErrorResponse
                {
                    Error = new ErrorDetail { Code = "NOT_FOUND", Message = "找不到該投票項目。" }
                });
            }

            // 2.更新資料
            item.Name = dto.Name.Trim();
            item.Description = dto.Description;

            try
            {
                await _repository.UpdateAsync(item);
                await _repository.SaveChangesAsync();
                return NoContent(); // 204 Success
            }
            catch (Exception ex)
            {
                return StatusCode(500, new ErrorResponse
                {
                    Error = new ErrorDetail { Code = "SERVER_ERROR", Message = "伺服器發生錯誤：" + ex.Message }
                });
            }
        }


        [HttpPost]
        public async Task<IActionResult> Create(CreateVoteItemDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
            {
                return BadRequest(new ErrorResponse
                {
                    Error = new ErrorDetail { Code = "VALIDATION_ERROR", Message = "項目名稱不能為空。" }
                });
            }

            var item = new VoteItem
            {
                Name = dto.Name.Trim(),
                Description = dto.Description,
                VoteCount = 0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            await _repository.AddAsync(item);
            await _repository.SaveChangesAsync();

            return CreatedAtAction(nameof(Update), new { id = item.Id }, item);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _repository.DeleteAsync(id);
            await _repository.SaveChangesAsync();
            return NoContent();
        }
    }
}
