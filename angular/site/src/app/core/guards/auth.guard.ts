import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import {
  CanActivate,
  Router,
  UrlTree,
} from '@angular/router';
import { UserService } from '../services/user.service';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  private userService = inject(UserService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID); // Inject platformId

  canActivate(): boolean | UrlTree {
    const isBrowser = isPlatformBrowser(this.platformId);
    const user = this.userService.getUser();
    const hasToken = isBrowser && this.hasValidToken(); // only check token in browser

    if (user && hasToken) {
      return this.router.parseUrl('/'); // redirect to home or dashboard
    }

    return true; // allow access
  }

  private hasValidToken(): boolean {
    const token =
      localStorage.getItem('jwt_token') ||
      (document.cookie.match(/(^| )jwt_token=([^;]+)/)?.[2] ?? null);

    return !!token;
  }
}
