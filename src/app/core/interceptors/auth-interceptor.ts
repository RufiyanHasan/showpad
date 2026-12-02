import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth-service/auth-service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService); // CHANGED: no direct localStorage
  const token = auth.getToken();
  const isApi = req.url.startsWith('/api'); // CHANGED: only our API gets the token

  const authed =
    token && isApi // CHANGED: no more "Bearer null"
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authed).pipe(
    catchError((err: HttpErrorResponse) => {
      console.error(err);
      if (err.status === 401) auth.logout(); // CHANGED: assumes logout() exists; add it if not
      return throwError(() => err); // CHANGED: was EMPTY, which swallowed every error
    }),
  );
};
