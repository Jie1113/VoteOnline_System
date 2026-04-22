using System.Collections.Generic;
using System.Reflection.Emit;
using VoteService.Models;
using Microsoft.EntityFrameworkCore;

namespace VoteService.Data
{
    public class VotingContext : DbContext
    {
        public VotingContext(DbContextOptions<VotingContext> options) : base(options) { }

        public DbSet<VoteItem> VoteItems => Set<VoteItem>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<VoteItem>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Description).HasMaxLength(1000);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("GETDATE()");
                entity.Property(e => e.UpdatedAt).HasDefaultValueSql("GETDATE()");

                //加入資料庫約束
                entity.ToTable(t => t.HasCheckConstraint("CK_VoteCount_NonNeg", "[VoteCount] >= 0"));
            });
        }
    }
}
