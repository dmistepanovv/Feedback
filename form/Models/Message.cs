namespace form.Models
{
    public class Message
    {
        public int Id { get; set; }
        public int ContactId { get; set; }
        public int TopicId { get; set; }
        public string MessageText { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public Contact Contact { get; set; }
        public Topic Topic { get; set; }
    }
}
