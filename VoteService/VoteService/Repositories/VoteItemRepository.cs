using VoteService.Models;
using VoteService.Data;
using Microsoft.EntityFrameworkCore;

namespace VoteService.Repositories
{
    public class VoteItemRepository : IVoteItemRepository
    {
        private readonly VotingContext _context;
        public VoteItemRepository(VotingContext context) => _context = context;

        public async Task<IEnumerable<VoteItem>> GetAllAsync() => await _context.VoteItems.ToListAsync();
        public async Task<VoteItem?> GetByIdAsync(int id) => await _context.VoteItems.FindAsync(id);
        public async Task AddAsync(VoteItem item) => await _context.VoteItems.AddAsync(item);
        public async Task UpdateAsync(VoteItem item)
        {
            _context.Entry(item).State = EntityState.Modified;
            item.UpdatedAt = DateTime.UtcNow;
        }
        public async Task DeleteAsync(int id)
        {
            var item = await _context.VoteItems.FindAsync(id);
            if (item != null) _context.VoteItems.Remove(item);
        }
        public async Task<bool> ExistsAsync(int id) => await _context.VoteItems.AnyAsync(e => e.Id == id);
        public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
    }
}
