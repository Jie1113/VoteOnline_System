using Microsoft.AspNetCore.Mvc;
using VoteService.Models;
using VoteService.Services;

namespace VoteService.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VotesController : ControllerBase
    {
        private readonly IVotingService _votingService;
        public VotesController(IVotingService votingService)
        {
            this._votingService = votingService;
        }

        [HttpPost]
        public async Task<ActionResult<VoteResultDto>> Submit(SubmitVotesDto dto)
        {
            var result = await _votingService.SubmitVotesAsync(dto);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }
    }
}
