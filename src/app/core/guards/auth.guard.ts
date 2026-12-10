import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '@store/auth.store';

/**
 * Shopping requires an account (the cart is keyed by user id). Signed-out
 * visitors go to the login page, which sends them back afterwards.
 * The store hydrates from localStorage on creation, so this works on reload.
 */
export const authGuard: CanActivateFn = (_route, state) =>
  inject(AuthStore).isUserLoggedIn() ||
  inject(Router).createUrlTree(['/user/login'], { queryParams: { returnUrl: state.url } });

/** Admin pages (other than the login page) require an admin session. */
export const adminGuard: CanActivateFn = () =>
  inject(AuthStore).isAdminLoggedIn() || inject(Router).createUrlTree(['/admin/login']);

/** Keeps signed-in people off the login/register pages. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthStore);
  if (auth.isAdminLoggedIn()) return inject(Router).createUrlTree(['/admin/add-category']);
  if (auth.isUserLoggedIn()) return inject(Router).createUrlTree(['/catalog/categories']);
  return true;
};
