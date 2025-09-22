using System.Text.Json;

namespace form.Services
{
    public interface IRecaptchaService
    {
        Task<bool> ValidateRecaptchaAsync(string token);
    }

    public class RecaptchaService : IRecaptchaService
    {
        private readonly HttpClient _httpClient;
        private readonly string _secretKey;
        private readonly ILogger<RecaptchaService> _logger;

        public RecaptchaService(HttpClient httpClient, IConfiguration configuration, ILogger<RecaptchaService> logger)
        {
            _httpClient = httpClient;
            _logger = logger;
            _secretKey = configuration["RecaptchaSettings:SecretKey"] ?? "6Lckr9ArAAAAAAnFuvlcdb3fLmSBwxvPSgp9LplM";
        }

        public async Task<bool> ValidateRecaptchaAsync(string token)
        {
            if (string.IsNullOrEmpty(token))
            {
                _logger.LogWarning("Токен reCAPTCHA пустой");
                return false;
            }

            try
            {
                var parameters = new FormUrlEncodedContent(new[]
                {
                    new KeyValuePair<string, string>("secret", _secretKey),
                    new KeyValuePair<string, string>("response", token)
                });

                _logger.LogInformation("Отправка запроса к Google reCAPTCHA API");

                var response = await _httpClient.PostAsync("https://www.google.com/recaptcha/api/siteverify", parameters);
                var jsonResponse = await response.Content.ReadAsStringAsync();

                _logger.LogInformation($"Ответ reCAPTCHA API: {jsonResponse}");

                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };

                var recaptchaResponse = JsonSerializer.Deserialize<RecaptchaResponse>(jsonResponse, options);

                if (recaptchaResponse?.Success == true)
                {
                    _logger.LogInformation("reCAPTCHA проверка пройдена успешно");
                    return true;
                }
                else
                {
                    _logger.LogWarning($"reCAPTCHA проверка не пройдена. Ошибки: {string.Join(", ", recaptchaResponse?.ErrorCodes ?? Array.Empty<string>())}");
                    return false;
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Ошибка при проверке reCAPTCHA");
                return false;
            }
        }
    }

    public class RecaptchaResponse
    {
        public bool Success { get; set; }
        public string[] ErrorCodes { get; set; } = Array.Empty<string>();
        public DateTime ChallengeTs { get; set; }
        public string Hostname { get; set; } = string.Empty;
    }
}