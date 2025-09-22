using form.Data;
using form.Models;
using form.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Добавление сервисов в контейнер
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Добавление CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(builder =>
    {
        builder.WithOrigins("http://localhost:4200") // URL Angular приложения
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

// Добавление контекста базы данных
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// Регистрация HttpClient и RecaptchaService
builder.Services.AddHttpClient();
builder.Services.AddScoped<IRecaptchaService, RecaptchaService>();

var app = builder.Build();

// Настройка конвейера HTTP запросов
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Включение CORS
app.UseCors();

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

// Заполнение базы данных начальными данными
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

    // Автоматическое применение миграций
    dbContext.Database.Migrate();

    // Добавление тем, если их нет
    if (!dbContext.Topics.Any())
    {
        dbContext.Topics.AddRange(new[]
        {
            new Topic { Name = "Техподдержка" },
            new Topic { Name = "Продажи" },
            new Topic { Name = "Другое" },
            new Topic { Name = "Предложения и пожелания" }
        });
        await dbContext.SaveChangesAsync();
    }
}


app.Run();