import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FeedbackFormComponent } from './components/feedback-form/feedback-form.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, FeedbackFormComponent],
  template: `
    <div class="app-container">
      <header>
        <h1>Система обратной связи</h1>
      </header>
      
      <main>
        <app-feedback-form></app-feedback-form>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    header {
      background: rgba(255, 255, 255, 0.1);
      padding: 20px 0;
      text-align: center;
      backdrop-filter: blur(10px);
    }

    header h1 {
      color: white;
      margin: 0;
      font-size: 28px;
      font-weight: 300;
    }

    main {
      padding: 20px 0;
    }
  `]
})
export class AppComponent {
  title = 'feedback-form-frontend';
}