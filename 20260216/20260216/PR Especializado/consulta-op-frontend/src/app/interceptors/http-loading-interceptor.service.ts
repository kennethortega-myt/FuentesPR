import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';
import { LoadingService } from '../components/loading/loading.service';
import { environment } from '../../environments/environment';

@Injectable()
export class HttpLoadingInterceptorService implements HttpInterceptor {
  constructor(private readonly loadingService: LoadingService) {}

  // 🔹 URLs que no deben activar el loading
  private readonly ignoredUrls: string[] = [
    '/assets/i18n/',              // Traducciones
    '/assets/mapas/amcharts5/',   // Mapas
    '/reportes/generar',          // Generando reporte
  ];

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    // Verifica si la URL actual debe ser ignorada
    const isIgnored = this.ignoredUrls.some((url) =>
      req.url.toLowerCase().includes(url.toLowerCase())
    );

    // Si está en la lista de excepciones, solo pasa la petición sin mostrar loading
    if (isIgnored) {
      return next.handle(req);
    }
    const startTime = performance.now();
    const startDate = new Date();
    this.loadingService.show();

    return next.handle(req).pipe(
      tap((event) => {
        if (event instanceof HttpResponse && !environment.production) {
          const elapsed = performance.now() - startTime;
          const method = req.method.toUpperCase();
          const status = event.status;
          const emoji = status >= 200 && status < 300 ? '✅' : '❌';
          const authHeader = req.headers.get('Authorization');
          const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : '(sin token)';
          const timeStr = startDate.toLocaleTimeString('es-PE', { hour12: false }) + '.' + startDate.getMilliseconds().toString().padStart(3, '0');

          // only for dev check enviroment

          console.log(`🕒 Hora: ${timeStr}`);
          console.log(`🔑 Token: ${bearerToken.substring(0, 25)}...`);
          console.log(`${emoji} [${method}] ${req.url} — ${status} — ${elapsed.toFixed(2)} ms`);
        }
      }),
      finalize(() => {
        setTimeout(() => this.loadingService.hide(), 1250)
      })
    );
  }
}
