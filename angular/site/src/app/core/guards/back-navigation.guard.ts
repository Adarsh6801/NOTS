import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class BackNavigationGuard implements CanActivate {

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  canActivate(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      const navigation = this.router.getCurrentNavigation();

      if (navigation?.trigger === 'popstate') {
        // Detected back/forward browser button
        this.router.navigate(['/'], { replaceUrl: true });

        // Optionally prevent further back navigation
        history.pushState(null, '', window.location.href);
        window.onpopstate = () => {
          history.pushState(null, '', window.location.href);
        };

        return false;
      }
    }

    return true;
  }
}
