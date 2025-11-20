// src/app/services/notification.service.ts
import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon, SweetAlertPosition } from 'sweetalert2';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  showNotification(
    message: string = 'Example notification text.',
    position: SweetAlertPosition = 'bottom-start',
    duration: number = 3000,
    showCloseButton: boolean = true,
    callback?: () => void
  ): void {
    const toast = Swal.mixin({
      toast: true,
      position: position,
      showConfirmButton: false,
      timer: duration,
      showCloseButton: showCloseButton,
      customClass: {
        popup: 'custom-toast', // Optional: Add custom CSS class for styling
      },
    });

    toast
      .fire({
        title: message,
        icon:'success'
      })
      .then((result) => {
        if (result.dismiss && callback) {
          callback(); // Execute callback if provided and toast is dismissed
        }
      });
  }

  // Optional: Method for colored notifications
  showColoredNotification(
    message: string = 'Example notification text.',
    position: SweetAlertPosition = 'bottom-start',
    duration: number = 3000,
    showCloseButton: boolean = true,
    color: string = 'primary',
    targetElementId?: string,
    icon:SweetAlertIcon='success',
    callback?: () => void
  ): void {
    const toast = Swal.mixin({
      toast: true,
      position: position,
      showConfirmButton: false,
      timer: duration,
      showCloseButton: showCloseButton,
      customClass: {
        popup: `color-${color}`,
      },
      target: targetElementId ? document.getElementById(targetElementId) || 'body' : 'body',
    });

    toast
      .fire({
        title: message,
        icon:icon,
      })
      .then((result) => {
        if (result.dismiss && callback) {
          callback();
        }
      });
  }
}