using VoteService.Models;

namespace VoteService.Repositories
{
    public interface IVoteItemRepository
    {
        Task<IEnumerable<VoteItem>> GetAllAsync();
        Task<VoteItem?> GetByIdAsync(int id);
        Task AddAsync(VoteItem item);
        Task UpdateAsync(VoteItem item);
        Task DeleteAsync(int id);
        Task<bool> ExistsAsync(int id);
        Task SaveChangesAsync();
    }
}
