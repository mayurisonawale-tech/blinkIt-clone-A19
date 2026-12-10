import { inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withMethods } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Observable, exhaustMap, pipe, tap } from 'rxjs';
import { CategoryPayload, ProductPayload } from '@core/models';
import { CatalogApiService } from '@core/services/catalog-api.service';
import { toErrorMessage } from '@core/utils/http-error';
import { CatalogStore } from './catalog.store';
import { setError, setFulfilled, setPending, withRequestStatus } from './features/with-request-status.feature';

/** Lets the caller react once the write succeeds (reset a form, close a dialog…). */
interface Callback {
  onSuccess?: () => void;
}

/**
 * Admin write operations. Reads are shared with shoppers through
 * CatalogStore; after a category write this store refreshes it.
 */
export const AdminStore = signalStore(
  { providedIn: 'root' },
  withRequestStatus(),
  withMethods((store, api = inject(CatalogApiService), catalog = inject(CatalogStore)) => {
    /** Builds an rxMethod that runs one write with shared status handling. */
    const write = <T extends Callback>(request: (input: T) => Observable<unknown>, failure: string) =>
      rxMethod<T>(
        pipe(
          tap(() => patchState(store, setPending())),
          exhaustMap((input) =>
            request(input).pipe(
              tapResponse({
                next: () => {
                  patchState(store, setFulfilled());
                  input.onSuccess?.();
                },
                error: (err) => patchState(store, setError(toErrorMessage(err, failure))),
              }),
            ),
          ),
        ),
      );

    return {
      addCategory: write<CategoryPayload & Callback>(
        ({ onSuccess: _, ...payload }) => api.addCategory(payload).pipe(tap(() => catalog.loadCategories())),
        'Could not add the category.',
      ),
      editCategory: write<{ id: string; payload: CategoryPayload } & Callback>(
        ({ id, payload }) => api.editCategory(id, payload).pipe(tap(() => catalog.loadCategories())),
        'Could not update the category.',
      ),
      addProduct: write<{ categoryId: string; payload: ProductPayload } & Callback>(
        ({ categoryId, payload }) => api.addProduct(categoryId, payload),
        'Could not add the product.',
      ),
      editProduct: write<{ id: string; payload: ProductPayload } & Callback>(
        ({ id, payload }) => api.editProduct(id, payload),
        'Could not update the product.',
      ),
    };
  }),
);
