import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { FormService } from '../../services/form.service';
import { Topic, FormResponse } from '../../models/form.model';

declare var grecaptcha: any;

@Component({
  selector: 'app-feedback-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  providers: [FormService],
  template: `
    <div class="feedback-container">
      <div class="feedback-card">
        <!-- Форма -->
        <div *ngIf="!isSubmitted" class="form-section">
          <h2>Форма обратной связи</h2>
          
          <form [formGroup]="feedbackForm" (ngSubmit)="onSubmit()">
            <!-- Email -->
            <div class="form-group">
              <label for="email">Email: <span class="required">*</span></label>
              <input
                type="email"
                id="email"
                formControlName="email"
                [class.error]="getFieldError('email')"
                placeholder="example@email.com">
              <div class="error-message" *ngIf="getFieldError('email')">
                {{ getFieldError('email') }}
              </div>
            </div>

            <!-- Телефон -->
            <div class="form-group">
              <label for="phone">Телефон: <span class="required">*</span></label>
              <input
                type="tel"
                id="phone"
                formControlName="phone"
                (input)="formatPhoneNumber($event)"
                [class.error]="getFieldError('phone')"
                placeholder="+7XXXXXXXXXX">
              <div class="error-message" *ngIf="getFieldError('phone')">
                {{ getFieldError('phone') }}
              </div>
            </div>

            <!-- Тема сообщения -->
            <div class="form-group">
              <label for="topic">Тема сообщения: <span class="required">*</span></label>
              <select
                id="topic"
                formControlName="topicId"
                [class.error]="getFieldError('topicId')">
                <option value="">Выберите тему</option>
                <option *ngFor="let topic of topics" [value]="topic.id">
                  {{ topic.name }}
                </option>
              </select>
              <div class="error-message" *ngIf="getFieldError('topicId')">
                {{ getFieldError('topicId') }}
              </div>
            </div>

            <!-- Сообщение -->
            <div class="form-group">
              <label for="message">Сообщение: <span class="required">*</span></label>
              <textarea
                id="message"
                formControlName="message"
                [class.error]="getFieldError('message')"
                placeholder="Введите ваше сообщение (минимум 10 символов)"
                rows="4"></textarea>
              <div class="error-message" *ngIf="getFieldError('message')">
                {{ getFieldError('message') }}
              </div>
            </div>

            <!-- reCAPTCHA -->
            <div class="form-group">
              <label>Подтверждение: <span class="required">*</span></label>
              <div #recaptchaElement class="recaptcha-container" 
                   [style.display]="recaptchaLoaded ? 'flex' : 'none'">
              </div>
              <div class="recaptcha-loading" *ngIf="!recaptchaLoaded">
                Загрузка reCAPTCHA...
              </div>
              <div class="error-message" *ngIf="captchaError">
                {{ captchaError }}
              </div>
            </div>

            <!-- Общая ошибка -->
            <div class="error-message" *ngIf="errorMessage">
              {{ errorMessage }}
            </div>

            <!-- Кнопка отправки -->
            <button
              type="submit"
              [disabled]="isLoading || !isCaptchaValid || !recaptchaLoaded"
              class="submit-button">
              <span *ngIf="!isLoading">Отправить</span>
              <span *ngIf="isLoading">Отправляется...</span>
            </button>
          </form>
        </div>

        <!-- Результат отправки -->
        <div *ngIf="isSubmitted && submissionResult" class="result-section">
          <h2>✅ Сообщение успешно отправлено!</h2>
          
          <div class="result-details">
            <div class="result-item">
              <strong>Email:</strong> {{ submissionResult.contact.email }}
            </div>
            <div class="result-item">
              <strong>Телефон:</strong> {{ submissionResult.contact.phone }}
            </div>
            <div class="result-item">
              <strong>Тема:</strong> {{ submissionResult.topic }}
            </div>
            <div class="result-item">
              <strong>Сообщение:</strong> {{ submissionResult.message }}
            </div>
            <div class="result-item">
              <strong>Дата отправки:</strong> {{ submissionResult.createdAt | date:'short' }}
            </div>
            <div class="result-item">
              <strong>ID сообщения:</strong> {{ submissionResult.messageId }}
            </div>
          </div>

          <button (click)="resetForm()" class="reset-button">
            Отправить еще одно сообщение
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feedback-container {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }

    .feedback-card {
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      padding: 30px;
    }

    h2 {
      color: #333;
      text-align: center;
      margin-bottom: 30px;
      font-size: 24px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
      color: #555;
    }

    .required {
      color: #e74c3c;
    }

    input, select, textarea {
      width: 100%;
      padding: 12px;
      border: 2px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      transition: border-color 0.3s ease;
      box-sizing: border-box;
    }

    input:focus, select:focus, textarea:focus {
      outline: none;
      border-color: #3498db;
    }

    input.error, select.error, textarea.error {
      border-color: #e74c3c;
    }

    .error-message {
      color: #e74c3c;
      font-size: 12px;
      margin-top: 5px;
      min-height: 18px;
    }

    .recaptcha-container {
      margin: 10px 0;
      display: flex;
      justify-content: center;
      min-height: 78px;
    }

    .recaptcha-loading {
      text-align: center;
      color: #666;
      padding: 20px 0;
      font-style: italic;
    }

    .submit-button {
      width: 100%;
      background: #3498db;
      color: white;
      padding: 12px;
      border: none;
      border-radius: 4px;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      transition: background 0.3s ease;
    }

    .submit-button:hover:not(:disabled) {
      background: #2980b9;
    }

    .submit-button:disabled {
      background: #bdc3c7;
      cursor: not-allowed;
    }

    .result-section {
      text-align: center;
    }

    .result-section h2 {
      color: #27ae60;
      margin-bottom: 20px;
    }

    .result-details {
      background: #f8f9fa;
      border-radius: 4px;
      padding: 20px;
      margin: 20px 0;
      text-align: left;
    }

    .result-item {
      margin-bottom: 10px;
      padding: 8px 0;
      border-bottom: 1px solid #e9ecef;
    }

    .result-item:last-child {
      border-bottom: none;
    }

    .result-item strong {
      display: inline-block;
      width: 140px;
      color: #555;
    }

    .reset-button {
      background: #95a5a6;
      color: white;
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      transition: background 0.3s ease;
    }

    .reset-button:hover {
      background: #7f8c8d;
    }

    @media (max-width: 768px) {
      .feedback-container {
        margin: 10px;
        padding: 10px;
      }
      
      .feedback-card {
        padding: 20px;
      }
      
      .result-item strong {
        width: 100px;
      }
    }
  `]
})
export class FeedbackFormComponent implements OnInit, AfterViewInit {
  @ViewChild('recaptchaElement', { static: false }) recaptchaElement!: ElementRef;
  
  feedbackForm: FormGroup;
  topics: Topic[] = [];
  isSubmitted = false;
  isLoading = false;
  submissionResult: FormResponse | null = null;
  errorMessage = '';
  captchaError = '';
  isCaptchaValid = false;
  recaptchaLoaded = false;
  captchaResponse = '';
  recaptchaWidgetId: any;
  
  private readonly RECAPTCHA_SITE_KEY = '6Lckr9ArAAAAAJ0QYrQ39yIf_q7sXcjEzZnoEVCz';

  constructor(
    private fb: FormBuilder,
    private formService: FormService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.feedbackForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+7\d{10}$/)]],
      topicId: ['', [Validators.required, Validators.min(1)]],
      message: ['', [Validators.required, Validators.minLength(10)]],
      captchaToken: ['']
    });
  }

  ngOnInit(): void {
    this.loadTopics();
    if (isPlatformBrowser(this.platformId)) {
      this.loadRecaptchaScript();
    }
  }

  ngAfterViewInit(): void {
    // reCAPTCHA будет инициализирована после загрузки скрипта
  }

  private loadRecaptchaScript(): void {
    if (typeof grecaptcha !== 'undefined') {
      this.initRecaptcha();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?onload=initRecaptcha&render=explicit`;
    script.async = true;
    script.defer = true;
    
    // Глобальная функция для инициализации
    (window as any).initRecaptcha = () => {
      setTimeout(() => this.initRecaptcha(), 100);
    };
    
    script.onerror = () => {
      this.captchaError = 'Не удалось загрузить reCAPTCHA';
      this.recaptchaLoaded = false;
    };
    
    document.head.appendChild(script);
  }

  private initRecaptcha(): void {
    if (this.recaptchaElement?.nativeElement && typeof grecaptcha !== 'undefined') {
      try {
        this.recaptchaWidgetId = grecaptcha.render(this.recaptchaElement.nativeElement, {
          'sitekey': this.RECAPTCHA_SITE_KEY,
          'callback': (response: string) => {
            this.onCaptchaSuccess(response);
          },
          'expired-callback': () => {
            this.onCaptchaExpired();
          },
          'error-callback': () => {
            this.onCaptchaError();
          }
        });
        this.recaptchaLoaded = true;
      } catch (error) {
        console.error('Ошибка инициализации reCAPTCHA:', error);
        this.captchaError = 'Ошибка инициализации reCAPTCHA';
        this.recaptchaLoaded = false;
      }
    }
  }

  private onCaptchaSuccess(response: string): void {
    this.captchaResponse = response;
    this.isCaptchaValid = true;
    this.captchaError = '';
    this.feedbackForm.patchValue({ captchaToken: response });
    console.log('reCAPTCHA пройдена успешно');
  }

  private onCaptchaExpired(): void {
    this.isCaptchaValid = false;
    this.captchaError = 'CAPTCHA истекла, пожалуйста, выполните проверку заново';
    this.feedbackForm.patchValue({ captchaToken: '' });
  }

  private onCaptchaError(): void {
    this.isCaptchaValid = false;
    this.captchaError = 'Ошибка при загрузке CAPTCHA';
    this.feedbackForm.patchValue({ captchaToken: '' });
  }

  loadTopics(): void {
    console.log('Загрузка тем...');
    
    this.formService.getTopics().subscribe({
      next: (topics) => {
        console.log('Темы получены:', topics);
        this.topics = topics;
      },
      error: (error) => {
        console.error('Ошибка загрузки тем:', error);
        this.errorMessage = 'Не удалось загрузить темы сообщений';
      }
    });
  }

  formatPhoneNumber(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    
    if (value.length > 0 && !value.startsWith('7')) {
      if (value.startsWith('8')) {
        value = '7' + value.substring(1);
      } else if (value.startsWith('9')) {
        value = '7' + value;
      }
    }

    if (value.length > 11) {
      value = value.substring(0, 11);
    }

    const formattedValue = value.length > 0 ? '+' + value : '';
    this.feedbackForm.patchValue({ phone: formattedValue });
  }

  onSubmit(): void {
    if (this.feedbackForm.valid && this.isCaptchaValid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.captchaError = '';

      this.formService.submitForm(this.feedbackForm.value).subscribe({
        next: (response) => {
          this.submissionResult = response;
          this.isSubmitted = true;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Ошибка отправки формы:', error);
          this.errorMessage = error.error?.message || 'Произошла ошибка при отправке формы';
          this.isLoading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
      if (!this.isCaptchaValid) {
        this.captchaError = 'Пожалуйста, пройдите проверку CAPTCHA';
      }
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.feedbackForm.controls).forEach(key => {
      const control = this.feedbackForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.feedbackForm.get(fieldName);
    if (field && field.touched && field.errors) {
      if (field.errors['required']) {
        return this.getRequiredMessage(fieldName);
      }
      if (field.errors['email']) {
        return 'Некорректный формат email';
      }
      if (field.errors['pattern'] && fieldName === 'phone') {
        return 'Телефон должен быть в формате +7XXXXXXXXXX';
      }
      if (field.errors['minlength'] && fieldName === 'message') {
        return 'Сообщение должно содержать минимум 10 символов';
      }
      if (field.errors['min'] && fieldName === 'topicId') {
        return 'Выберите тему сообщения';
      }
    }
    return '';
  }

  private getRequiredMessage(fieldName: string): string {
    switch (fieldName) {
      case 'email': return 'Email обязателен';
      case 'phone': return 'Телефон обязателен';
      case 'topicId': return 'Тема сообщения обязательна';
      case 'message': return 'Сообщение не может быть пустым';
      default: return 'Поле обязательно';
    }
  }

  resetForm(): void {
    this.isSubmitted = false;
    this.submissionResult = null;
    this.errorMessage = '';
    this.captchaError = '';
    this.isCaptchaValid = false;
    this.captchaResponse = '';
    this.feedbackForm.reset();
    
    // Сброс reCAPTCHA
    if (typeof grecaptcha !== 'undefined' && this.recaptchaWidgetId !== undefined) {
      grecaptcha.reset(this.recaptchaWidgetId);
    }
  }
}