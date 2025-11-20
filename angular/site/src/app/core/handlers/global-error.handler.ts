import { ErrorHandler, Injectable, isDevMode } from '@angular/core';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: any): void {
     
    if (error?.message?.includes("Cannot read properties of undefined")) {
      return;
    }

    if (isDevMode()) {
      console.error('Global Error:', error);
    } else {
      // Report to monitoring service here
      console.log('no error', error);

    }
  }
}



