import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth-service.service';

@Injectable({
  providedIn: 'root',
})
export class TokenInterceptorService implements HttpInterceptor {
  private isRefreshing = false;

  constructor(private router: Router, private authService: AuthService) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const token: string = localStorage.getItem('token')!;
    let request = req;
    if (token && !req.url.includes('api/auth/refreshtoken')) {
      const cleanToken = token.replace(/['"]+/g, '');
      request = req.clone({
        setHeaders: {
          Authorization: `Bearer ${cleanToken}`,
        },
      });
    }
    return next.handle(request).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401 && !req.url.includes('api/auth')) {
          if (!this.isRefreshing) {
            this.isRefreshing = true;

            return this.authService.refreshToken().pipe(
              switchMap((res: any) => {
                this.isRefreshing = false;

                // Guardar nuevos tokens
                localStorage.setItem('token', JSON.stringify(res.token));
                localStorage.setItem('refreshToken', JSON.stringify(res.refreshToken));

                // Reintentar petición original con el nuevo token
                const newReq = req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${res.token}`,
                  },
                });
                return next.handle(newReq);
              }),
              catchError((refreshErr) => {
                this.isRefreshing = false;
                // Si también falla el refresh, limpiamos todo y redirigimos al login
                localStorage.clear();
                sessionStorage.clear();
                this.router.navigateByUrl('/');
                return throwError(() => refreshErr);
              })
            );
          }
        }

        return throwError(() => err);
      })
    );
  }
}
