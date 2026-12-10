import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideExperimentalZonelessChangeDetection,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { apiUrlInterceptor } from '@core/interceptors/api-url.interceptor';
import { AuthStore } from '@store/auth.store';
import { CartStore } from '@store/cart.store';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // No zone.js: change detection is driven by signals and template events.
    provideExperimentalZonelessChangeDetection(),
    provideRouter(
      routes,
      // Route params / query params arrive as component input() signals.
      withComponentInputBinding(),
      withViewTransitions(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    provideHttpClient(withFetch(), withInterceptors([apiUrlInterceptor])),
    // Restore the session (and start the cart sync) before the first navigation.
    provideAppInitializer(() => {
      inject(AuthStore);
      inject(CartStore);
    }),
  ],
};
