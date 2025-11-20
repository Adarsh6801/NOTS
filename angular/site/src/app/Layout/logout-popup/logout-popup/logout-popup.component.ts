import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-logout-popup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './logout-popup.component.html',
  styleUrl: './logout-popup.component.scss'
})
export class LogoutPopupComponent {
  @Output() onClose = new EventEmitter<void>();
  @Output() onLogout = new EventEmitter<void>();

  close() {
    this.onClose.emit();
  }

  confirmLogout() {
    this.onLogout.emit();
  }
}
