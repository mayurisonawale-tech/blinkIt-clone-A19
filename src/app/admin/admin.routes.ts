import { Routes } from '@angular/router';
import { adminGuard } from '@core/guards/auth.guard';

export default [
  {
    path: 'login',
    title: 'Admin login',
    loadComponent: () => import('./admin-login/admin-login.component').then((m) => m.AdminLoginComponent),
  },
  {
    path: '',
    canActivateChild: [adminGuard],
    children: [
      {
        path: 'add-category',
        title: 'Manage categories',
        loadComponent: () => import('./add-category/add-category.component').then((m) => m.AddCategoryComponent),
      },
      {
        path: 'add-product/:categoryId',
        title: 'Manage products',
        loadComponent: () => import('./add-product/add-product.component').then((m) => m.AddProductComponent),
      },
      { path: '', pathMatch: 'full', redirectTo: 'add-category' },
    ],
  },
] satisfies Routes;
