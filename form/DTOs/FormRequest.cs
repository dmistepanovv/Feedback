using System.ComponentModel.DataAnnotations;

namespace form.DTOs
{
    public class FormRequest
    {
        [Required(ErrorMessage = "Email обязателен")]
        [EmailAddress(ErrorMessage = "Некорректный формат email")]
        public string Email { get; set; }

        [Required(ErrorMessage = "Телефон обязателен")]
        [RegularExpression(@"^\+7\d{10}$", ErrorMessage = "Телефон должен быть в формате +7XXXXXXXXXX")]
        public string Phone { get; set; }

        [Required(ErrorMessage = "Тема сообщения обязательна")]
        [Range(1, int.MaxValue, ErrorMessage = "Выберите тему сообщения")]
        public int TopicId { get; set; }

        [Required(ErrorMessage = "Сообщение не может быть пустым")]
        [MinLength(10, ErrorMessage = "Сообщение должно содержать минимум 10 символов")]
        public string Message { get; set; }

        [Required(ErrorMessage = "CAPTCHA обязательна")]
        public string CaptchaToken { get; set; }
    }
}