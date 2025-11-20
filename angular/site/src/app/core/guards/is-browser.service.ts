import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class IsBrowserService {
  isBrowser(): boolean {
    return isPlatformBrowser(inject(PLATFORM_ID));
  }
}
