import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';
import { TransferState, makeStateKey } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';

const TOKEN_KEY = makeStateKey<string>('jwt_token');

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
  const transferState = inject(TransferState);
  const cookieService = inject(CookieService);
  const platformId = inject(PLATFORM_ID);

  let token: string | null = null;

  try {
    if (isPlatformBrowser(platformId)) {
      // Client-side: check transfer state first, then local storage, then cookies
      if (transferState.hasKey(TOKEN_KEY)) {
        token = transferState.get(TOKEN_KEY, null);
      } else {
        token = localStorage.getItem('jwt_token') || cookieService.get('jwt_token');
        // Store in transfer state for future use
        if (token) {
          transferState.set(TOKEN_KEY, token);
        }
      }
    } else {
      // Server-side: only use cookies
      token = cookieService.get('jwt_token');
      // Store in transfer state to pass to client
      if (token) {
        transferState.set(TOKEN_KEY, token);
      }
    }
  } catch (error) {
    // Handle any errors silently and continue without token
    console.warn('Error accessing token:', error);
    token = null;
  }

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(req);
};
