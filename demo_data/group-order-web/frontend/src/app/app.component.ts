import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { OrderListComponent } from './pages/order-list/order-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ButtonModule, OrderListComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  boothCode = signal('A03');
  feedbackFormUrl = signal('https://forms.gle/demo-feedback-placeholder');
}
