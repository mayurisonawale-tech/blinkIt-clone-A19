import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, pipe, switchMap, tap } from 'rxjs';
import { Category, Product, ProductWithQuantity } from '@core/models';
import { CatalogApiService } from '@core/services/catalog-api.service';
import { toErrorMessage } from '@core/utils/http-error';
import { CartStore } from './cart.store';
import { setError, setFulfilled, setPending, withRequestStatus } from './features/with-request-status.feature';

interface CatalogState {
  categories: Category[];
  products: Product[];
  selectedCategoryId: string | null;
  productsLoading: boolean;
}

/** Categories and the products of the category the shopper is browsing. */
export const CatalogStore = signalStore(
  { providedIn: 'root' },
  withState<CatalogState>({ categories: [], products: [], selectedCategoryId: null, productsLoading: false }),
  withRequestStatus(),
  withComputed(({ categories, products, selectedCategoryId }, cart = inject(CartStore)) => ({
    selectedCategory: computed(() => categories().find((c) => c._id === selectedCategoryId()) ?? null),
    /** Products decorated with the quantity already in the cart. */
    productsWithQuantity: computed<ProductWithQuantity[]>(() => {
      const quantities = cart.quantities();
      return products().map((product) => ({ ...product, quantity: quantities.get(product._id) ?? 0 }));
    }),
  })),
  withMethods((store, api = inject(CatalogApiService)) => ({
    loadCategories: rxMethod<void>(
      pipe(
        tap(() => patchState(store, setPending())),
        switchMap(() =>
          api.getCategories().pipe(
            tapResponse({
              next: (categories) => patchState(store, { categories }, setFulfilled()),
              error: (err) => patchState(store, setError(toErrorMessage(err, 'Could not load categories.'))),
            }),
          ),
        ),
      ),
    ),

    /** Feed it the route's category id signal; it reloads products whenever the id changes. */
    loadProductsFor: rxMethod<string | null | undefined>(
      pipe(
        tap((categoryId) =>
          patchState(store, { selectedCategoryId: categoryId ?? null, products: [], productsLoading: !!categoryId }),
        ),
        switchMap((categoryId) => {
          if (!categoryId) return EMPTY;
          return api.getProductsByCategory(categoryId).pipe(
            tapResponse({
              next: (products) => patchState(store, { products, productsLoading: false }),
              error: (err) =>
                patchState(store, { productsLoading: false }, setError(toErrorMessage(err, 'Could not load products.'))),
            }),
          );
        }),
      ),
    ),
  })),
);
