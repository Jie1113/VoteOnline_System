using VoteService.Data;
using VoteService.Models;
using Microsoft.EntityFrameworkCore;

namespace VoteService.Services
{
    public class VotingService : IVotingService
    {
        private readonly VotingContext _context;
        public VotingService(VotingContext context) => _context = context;

        public async Task<VoteResultDto> SubmitVotesAsync(SubmitVotesDto dto)
        {
            if (dto.VoteItemIds == null || !dto.VoteItemIds.Any())
                return new VoteResultDto { Success = false, Message = "未選擇任何項目" };

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var items = await _context.VoteItems
                    .Where(i => dto.VoteItemIds.Contains(i.Id))
                    .ToListAsync();

                if (items.Count != dto.VoteItemIds.Distinct().Count())
                    throw new Exception("部分項目不存在");

                foreach (var item in items)
                {
                    item.VoteCount++;
                    item.UpdatedAt = DateTime.Now;
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return new VoteResultDto
                {
                    Success = true,
                    Message = "投票成功",
                    UpdatedItems = items.Select(i => new VoteItemDto
                    {
                        Id = i.Id,
                        Name = i.Name,
                        VoteCount = i.VoteCount
                    }).ToList()
                };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return new VoteResultDto { Success = false, Message = ex.Message };
            }
        }
    }
}
