import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../Services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!req.url.includes('api')) {
    return next(req);
  }

  if (req.url.includes('/api/Reservations')) {
    const token = authService.getToken();
    if (!token) {
      router.navigate(['/login']);
      return throwError(() => new Error('Authentication required'));
    }

   const bearerToken = token.startsWith('Bearer ')
    ? token
    : `Bearer ${token}`;

  const authReq = req.clone({
    headers: req.headers.set('Authorization', bearerToken)
  });

    return next(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          authService.logout();
          router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }

  return next(req);
}