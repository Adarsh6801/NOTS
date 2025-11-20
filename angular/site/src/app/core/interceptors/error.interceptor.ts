import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';

export const errorInterceptor: HttpInterceptorFn= (req, next) => {
  const router = inject(Router);
  const userService = inject(UserService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle 401 Unauthorized
      if (error.status === 401) {
        console.warn('Unauthorized! Logging out...');
        userService.clearUser();
        router.navigate(['/login']);
      }

      // Handle other global errors if needed
      if (error.status === 403) {
        alert('Access denied.');
      }

      return throwError(() => {
       console.log(error);
       
        return error
      }); // propagate the error
    })
  );
};