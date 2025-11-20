import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-summary-popup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './summary-popup.component.html',
  styleUrl: './summary-popup.component.scss'
})
export class SummaryPopupComponent {
  @Input() show: boolean = false;
  @Input() evaluationSummary: any[] = [];
  @Output() onClose = new EventEmitter<void>();

  closeModal() {
    this.onClose.emit();
  }
}
