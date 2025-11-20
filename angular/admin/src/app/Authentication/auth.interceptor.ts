// auth.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private router: Router) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      try {
        const base64Payload = token.split('.')[1];
        const payload = atob(base64Payload);
        const decoded = JSON.parse(payload);

        const loginDate = new Date(decoded.iat * 1000); // convert seconds to ms
        const loginDay = loginDate.toDateString();      // e.g., "Thu Aug 07 2025"

        const today = new Date().toDateString();

        if (loginDay !== today) {
          // console.log("❌ It's a new day — force logout");
          // localStorage.removeItem('jwt_token');
          localStorage.clear();
          this.router.navigate(['/login']);
          // router.navigate(['/login']); // If inside a guard
        } else {
          // console.log("✅ Same day — allow access");
        }

      } catch (err) {
        // console.error("Token decode error:", err);
        localStorage.clear();
        this.router.navigate(['/login']);
      }
    }
    const authReq = token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          localStorage.clear();
          this.router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
}
