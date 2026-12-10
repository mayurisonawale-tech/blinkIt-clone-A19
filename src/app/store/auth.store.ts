import { HttpErrorResponse } from '@angular/common/http';
import { computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { exhaustMap, pipe, tap } from 'rxjs';
import { AdminSession, LoginCredentials, RegisterPayload, User } from '@core/models';
import { AuthApiService } from '@core/services/auth-api.service';
import { STORAGE_KEYS, readStorage, writeStorage } from '@core/utils/storage';
import { toErrorMessage } from '@core/utils/http-error';
import { setError, setIdle, setPending, withRequestStatus } from './features/with-request-status.feature';

interface AuthState {
  user: User | null;
  admin: AdminSession | null;
}

interface WithReturnUrl {
  returnUrl: string;
}

/**
 * Session state for shoppers and the admin. The two sessions are mutually
 * exclusive: starting one ends the other. Both are persisted to localStorage
 * by an effect, so a page reload restores them.
 */
export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState<AuthState>({ user: null, admin: null }),
  withRequestStatus(),
  withComputed(({ user, admin }) => ({
    isUserLoggedIn: computed(() => user() !== null),
    isAdminLoggedIn: computed(() => admin() !== null),
    isGuest: computed(() => user() === null && admin() === null),
    userId: computed(() => user()?._id ?? null),
    userName: computed(() => user()?.userName ?? ''),
  })),
  withMethods((store, api = inject(AuthApiService), router = inject(Router)) => {
    const startUserSession = (user: User, returnUrl: string) => {
      patchState(store, { user, admin: null }, setIdle());
      void router.navigateByUrl(returnUrl);
    };

    return {
      login: rxMethod<LoginCredentials & WithReturnUrl>(
        pipe(
          tap(() => patchState(store, setPending())),
          exhaustMap(({ returnUrl, ...credentials }) =>
            api.userLogin(credentials).pipe(
              tapResponse({
                next: ({ user }) => startUserSession(user, returnUrl),
                error: (err: HttpErrorResponse) =>
                  patchState(
                    store,
                    setError(
                      err.status === 401
                        ? 'Invalid username or password.'
                        : toErrorMessage(err, 'Could not sign you in. Please try again.'),
                    ),
                  ),
              }),
            ),
          ),
        ),
      ),

      /** Registering signs the user straight in. */
      register: rxMethod<RegisterPayload & WithReturnUrl>(
        pipe(
          tap(() => patchState(store, setPending())),
          exhaustMap(({ returnUrl, ...payload }) =>
            api.register(payload).pipe(
              tapResponse({
                next: ({ user }) => startUserSession(user, returnUrl),
                error: (err) =>
                  patchState(store, setError(toErrorMessage(err, 'Could not create your account. Please try again.'))),
              }),
            ),
          ),
        ),
      ),

      adminLogin: rxMethod<LoginCredentials>(
        pipe(
          tap(() => patchState(store, setPending())),
          exhaustMap((credentials) =>
            api.adminLogin(credentials).pipe(
              tapResponse({
                next: (admin) => {
                  patchState(store, { admin: admin ?? {}, user: null }, setIdle());
                  void router.navigate(['/admin/add-category']);
                },
                error: (err: HttpErrorResponse) =>
                  patchState(
                    store,
                    setError(
                      err.status === 401
                        ? 'Invalid admin credentials.'
                        : toErrorMessage(err, 'Admin login failed. Please try again.'),
                    ),
                  ),
              }),
            ),
          ),
        ),
      ),

      logoutUser(): void {
        patchState(store, { user: null }, setIdle());
        void router.navigate(['/']);
      },

      logoutAdmin(): void {
        patchState(store, { admin: null }, setIdle());
        void router.navigate(['/']);
      },
    };
  }),
  withHooks({
    onInit(store) {
      // Hydrate when the store is created, not when this module is first
      // evaluated, so the session read from localStorage is never stale.
      patchState(store, {
        user: readStorage<User>(STORAGE_KEYS.user),
        admin: readStorage<AdminSession>(STORAGE_KEYS.admin),
      });

      // Single place that keeps localStorage in step with the session signals.
      effect(() => {
        writeStorage(STORAGE_KEYS.user, store.user());
        writeStorage(STORAGE_KEYS.admin, store.admin());
      });
    },
  }),
);
