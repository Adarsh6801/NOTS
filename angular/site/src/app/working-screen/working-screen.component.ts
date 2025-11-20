import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-working-screen',
  standalone: true,
  imports: [],
  templateUrl: './working-screen.component.html',
  styleUrl: './working-screen.component.css'
})
export class WorkingScreenComponent {
  @Input() message: string = 'Almost There!';
  @Input() qrLink: string = 'https://yourapp.link';
}

