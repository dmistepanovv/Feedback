using form.Data;
using form.DTOs;
using form.Models;
using form.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading.Tasks;

namespace form.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FormController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IRecaptchaService _recaptchaService;

        public FormController(ApplicationDbContext context, IRecaptchaService recaptchaService)
        {
            _context = context;
            _recaptchaService = recaptchaService;
        }

        // Метод для получения списка тем
        [HttpGet("topics")]
        public async Task<IActionResult> GetTopics()
        {
            try
            {
                var topics = await _context.Topics
                    .Select(t => new { t.Id, t.Name })
                    .ToListAsync();

                return Ok(topics);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpPost]
        public async Task<IActionResult> SubmitFeedback([FromBody] FormRequest request)
        {
            try
            {
                // 1. Валидация модели
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                // 2. Проверка reCAPTCHA
                var isValidCaptcha = await _recaptchaService.ValidateRecaptchaAsync(request.CaptchaToken);
                if (!isValidCaptcha)
                {
                    return BadRequest(new { message = "reCAPTCHA проверка не пройдена" });
                }

                // 3. Поиск существующего контакта
                var existingContact = await _context.Contacts
                    .FirstOrDefaultAsync(c => c.Email == request.Email && c.Phone == request.Phone);

                Contact contact;

                // 4. Если контакт не существует - создаем новый
                if (existingContact == null)
                {
                    contact = new Contact
                    {
                        Email = request.Email,
                        Phone = request.Phone,
                        CreatedAt = DateTime.UtcNow
                    };
                    _context.Contacts.Add(contact);
                    await _context.SaveChangesAsync();
                }
                else
                {
                    contact = existingContact;
                }

                // 5. Создаем сообщение
                var message = new Message
                {
                    ContactId = contact.Id,
                    TopicId = request.TopicId,
                    MessageText = request.Message,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Messages.Add(message);
                await _context.SaveChangesAsync();

                // 6. Получаем полную информацию о сохраненном сообщении
                var savedMessage = await _context.Messages
                    .Include(m => m.Contact)
                    .Include(m => m.Topic)
                    .FirstOrDefaultAsync(m => m.Id == message.Id);

                // 7. Возвращаем детальный результат
                return Ok(new
                {
                    Success = true,
                    MessageId = savedMessage!.Id,
                    Contact = new
                    {
                        savedMessage.Contact.Email,
                        savedMessage.Contact.Phone
                    },
                    Topic = savedMessage.Topic.Name,
                    Message = savedMessage.MessageText,
                    CreatedAt = savedMessage.CreatedAt
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Internal server error: {ex.Message}" });
            }
        }
    }
}