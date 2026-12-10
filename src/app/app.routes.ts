import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Blinkit Clone · Groceries in minutes',
    loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent),
  },
  { path: 'admin', loadChildren: () => import('./admin/admin.routes') },
  { path: 'user', loadChildren: () => import('./user-auth/user-auth.routes') },
  { path: 'catalog', loadChildren: () => import('./catalog/catalog.routes') },
  // Unknown URLs fall back to the landing page rather than a blank screen.
  { path: '**', redirectTo: '' },
];
