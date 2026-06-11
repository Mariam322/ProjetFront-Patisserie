// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

import { routes } from './app.routes';
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';   // ← ajuste le chemin si besoin

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),

    // Configuration HTTP + Interceptors (obligatoire en standalone)
    provideHttpClient(withInterceptorsFromDi()),

    // Ton JwtInterceptor
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true,
    },
  ],
};