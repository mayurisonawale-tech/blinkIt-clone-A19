/**
 * Every API path in one place. Paths are relative: `apiUrlInterceptor`
 * prefixes them with `environment.apiUrl`, so no service touches the base URL.
 */
export const API_ENDPOINTS = {
  auth: {
    adminLogin: 'admin/login',
    userLogin: 'auth/user/login',
    userRegister: 'auth/user/register',
  },
  categories: {
    list: 'categories',
    add: 'add-category',
    edit: (id: string) => `edit-category/${id}`,
  },
  products: {
    byCategory: (categoryId: string) => `products/${categoryId}`,
    add: 'add-product',
    edit: (id: string) => `edit-product/${id}`,
  },
  cart: {
    add: 'add-to-cart',
    remove: 'remove-from-cart',
    populated: (userId: string) => `populated-cart-items/${userId}`,
  },
} as const;
