using VoteService.Models;
namespace VoteService.Services
{
    public interface IVotingService
    {
        Task<VoteResultDto> SubmitVotesAsync(SubmitVotesDto dto);
    }
}
