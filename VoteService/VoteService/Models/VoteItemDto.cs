namespace VoteService.Models
{
    public class VoteItemDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int VoteCount { get; set; }
    }
    public class CreateVoteItemDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
    }

    public class SubmitVotesDto
    {
        public List<int> VoteItemIds { get; set; } = new();
    }

    public class VoteResultDto
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public List<VoteItemDto> UpdatedItems { get; set; } = new();
    }
    public class UpdateVoteItemDto
    {
        public string Name { get; set; }
        public string Description { get; set; }
    }

    
    public class ErrorResponse
    {
        public bool Success { get; set; } = false;
        public ErrorDetail Error { get; set; }
    }

    public class ErrorDetail
    {
        public string Code { get; set; }
        public string Message { get; set; }
    }
}
