import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';
import { TransferState, makeStateKey } from '@angular/core';

const TOKEN_KEY = makeStateKey<string>('jwt_token');

@Injectable({
  providedIn: 'root',
})
export class TokenService {
  constructor(
    private transferState: TransferState,
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(CookieService) private cookieService: CookieService 
  ) {}

  saveToken(token: string) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('jwt_token', token);
      this.cookieService.set('jwt_token', token, { secure: true });
      // Note: 'httpOnly: true' cannot be set via JavaScript
    }
    this.transferState.set(TOKEN_KEY, token);
  }

  getToken(): string {
    if (this.transferState.hasKey(TOKEN_KEY)) {
      return this.transferState.get(TOKEN_KEY, '');
    }
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('jwt_token') || this.cookieService.get('jwt_token');
    }
    return this.cookieService.get('jwt_token');
  }
}
