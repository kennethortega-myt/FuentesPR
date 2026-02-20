import { ApplicationConfig, provideZoneChangeDetection, LOCALE_ID, NgModule} from '@angular/core';
import {
  provideRouter,
  withInMemoryScrolling,
  withRouterConfig,
} from '@angular/router';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi,
  withJsonpSupport
} from '@angular/common/http';
import { MatPaginatorIntl, MAT_PAGINATOR_DEFAULT_OPTIONS } from '@angular/material/paginator';
import { provideNativeDateAdapter, MAT_DATE_LOCALE  } from '@angular/material/core';
import { routes } from './app.routes';
import { HttpErrorInterceptorService } from './interceptors/http-error-interceptor.service';
import { HttpLoadingInterceptorService } from './interceptors/http-loading-interceptor.service';
import { TokenInterceptorService } from './interceptors/token-interceptor.service';
import { PersonalizacionPaginatorMaterial } from './helpers/funciones';
import { ReportesAutomaticosComponent } from './pages/main/reportes-automaticos/reportes-automaticos.component';

// --- NUEVO PARA NGX-TRANSLATE ---

import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

registerLocaleData(localeEs); 

const savedLang = localStorage.getItem('selectedLang') ?? 'es';


export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideNativeDateAdapter(),
    provideRouter(
      routes,
      // withDebugTracing(),
      withRouterConfig({
        onSameUrlNavigation: 'reload',
      }),
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled',
      })
    ),
    provideHttpClient(withJsonpSupport(), withInterceptorsFromDi()),
    // Configuración de ngx-translate
    provideTranslateService({
      loader: provideTranslateHttpLoader({
        prefix: './assets/i18n/',
        suffix: '.json'
      }),
      lang: savedLang,
      fallbackLang: 'es'
    }),

    // Configuración regional para Angular Material Datepicker
    { provide: LOCALE_ID, useValue: 'es-ES' },
    { provide: MAT_DATE_LOCALE, useValue: 'es-ES' },

    
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TokenInterceptorService,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpLoadingInterceptorService,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpErrorInterceptorService,
      multi: true,
    },
    {
      provide: MatPaginatorIntl,
      useValue: PersonalizacionPaginatorMaterial(),
    },
    {
      provide: MAT_PAGINATOR_DEFAULT_OPTIONS,
      useValue: {
        pageSize: 10,
        showFirstLastButtons: true
      }
    },
    { provide: MatPaginatorIntl, useClass: ReportesAutomaticosComponent },
  ],
};
