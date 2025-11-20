import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AuthTokenGuard implements CanActivate {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  canActivate(): boolean | UrlTree {
    const isBrowser = isPlatformBrowser(this.platformId);

    // Check token only in browser environment
    const token = isBrowser
      ? localStorage.getItem('jwt_token') ||
        (document.cookie.match(/(^| )jwt_token=([^;]+)/)?.[2] ?? null)
      : null;

    if (!token) {
      return this.router.parseUrl('/login');
    }

    return true;
  }
}
