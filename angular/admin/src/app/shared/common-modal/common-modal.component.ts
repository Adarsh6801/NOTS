import { NgClass, NgIf } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

@Component({
  selector: 'app-common-modal',
  standalone: true,
  imports: [NgIf, NgClass],
  templateUrl: './common-modal.component.html',
  styles: `.animate {
    animation-duration: 0.3s;
    animation-fill-mode: both;
  }

  .animate-fade-in {
    animation-name: fadeIn;
  }

  .animate-slide-in-down {
    animation-name: slideInDown;
  }

  .animate-slide-in-up {
    animation-name: slideInUp;
  }

  .animate-fade-in-left {
    animation-name: fadeInLeft;
  }

  .animate-fade-in-right {
    animation-name: fadeInRight;
  }

  .animate-rotate-in-left {
    animation-name: rotateInLeft;
  }

  .animate-rotate-in-right {
    animation-name: rotateInRight;
  }

  .animate-zoom-in-up {
    animation-name: zoomInUp;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slideInDown {
    from { transform: translateY(-100%); }
    to { transform: translateY(0); }
  }

  @keyframes slideInUp {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }

  @keyframes fadeInLeft {
    from { opacity: 0; transform: translateX(-100%); }
    to { opacity: 1; transform: translateX(0); }
  }

  @keyframes fadeInRight {
    from { opacity: 0; transform: translateX(100%); }
    to { opacity: 1; transform: translateX(0); }
  }

  @keyframes rotateInLeft {
    from { transform: rotate(-90deg); opacity: 0; }
    to { transform: rotate(0); opacity: 1; }
  }

  @keyframes rotateInRight {
    from { transform: rotate(90deg); opacity: 0; }
    to { transform: rotate(0); opacity: 1; }
  }

  @keyframes zoomInUp {
    from { transform: scale(0.5); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }`
})
export class CommonModalComponent {
  @Input() isOpen: boolean = false;
  @Input() hasFooterContent: boolean = false;
  @Input() title: string = 'Modal Title';
  @Input() animation: string = 'fade-in';
  @Input() position: 'top' | 'center' | 'bottom' = 'center';
  @Input() size: 'small' | 'medium' | 'large' | 'extra-large' = 'medium';
  @Input() closeOnOutsideClick: boolean = true;
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();

  @ViewChild('modal') modal!: ElementRef;

  animations: string[] = [
    'fade-in', 'slide-in-down', 'slide-in-up', 'fade-in-left', 'fade-in-right',
    'rotate-in-left', 'rotate-in-right', 'zoom-in-up'
  ];

  closeModal(): void {
    console.log('Modal closed');
    this.isOpen = false;
    this.close.emit();
  }

  confirmAction(): void {
    console.log('Confirm action emitted');
    this.confirm.emit();
    this.closeModal();
  }

  handleOutsideClick(event: MouseEvent): void {
    if (this.closeOnOutsideClick && this.modal && !this.modal.nativeElement.contains(event.target)) {
      this.closeModal();
    }
  }
}