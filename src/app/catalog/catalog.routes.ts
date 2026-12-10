import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

// Shopping requires an account: the cart is keyed by user id.
export default [
  {
    path: '',
    canActivateChild: [authGuard],
    children: [
      {
        path: 'categories',
        title: 'Categories',
        loadComponent: () =>
          import('./components/categories/categories.component').then((m) => m.CategoriesComponent),
      },
      {
        path: 'products/:categoryId',
        title: 'Products',
        loadComponent: () => import('./components/products/products.component').then((m) => m.ProductsComponent),
      },
      {
        path: 'cart',
        title: 'Your cart',
        loadComponent: () => import('./components/cart/cart.component').then((m) => m.CartComponent),
      },
      { path: '', pathMatch: 'full', redirectTo: 'categories' },
      // Old bookmark: /catalog/products without an id.
      { path: 'products', redirectTo: 'categories' },
    ],
  },
] satisfies Routes;
