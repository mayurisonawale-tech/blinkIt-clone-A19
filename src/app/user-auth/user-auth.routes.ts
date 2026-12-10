import { Routes } from '@angular/router';
import { guestGuard } from '@core/guards/auth.guard';

export default [
  {
    path: 'login',
    title: 'Log in',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./components/user-login/user-login.component').then((m) => m.UserLoginComponent),
  },
  {
    path: 'register',
    title: 'Create an account',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./components/user-register/user-register.component').then((m) => m.UserRegisterComponent),
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
] satisfies Routes;
