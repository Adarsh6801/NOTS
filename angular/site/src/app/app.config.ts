import { ApplicationConfig, ErrorHandler, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { ModalModule } from 'ngx-bootstrap/modal';

import { routes } from './app.routes';
import { provideClientHydration, withHttpTransferCacheOptions } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { withInMemoryScrolling } from '@angular/router';
import { GlobalErrorHandler } from './core/handlers/global-error.handler';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    // provideClientHydration(
    //   withHttpTransferCacheOptions({
    //     includePostRequests: true
    //   })
    // ),
    provideAnimationsAsync(),
    provideHttpClient(
      withFetch(),
      withInterceptors([AuthInterceptor, errorInterceptor])
    ),
    importProvidersFrom(SweetAlert2Module.forRoot()),
    importProvidersFrom(ModalModule.forRoot()),
    { provide: ErrorHandler, useClass: GlobalErrorHandler }
  ]
};
