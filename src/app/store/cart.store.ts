import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, concatMap, pipe, switchMap, tap } from 'rxjs';
import { CartItem, Product } from '@core/models';
import { CartApiService } from '@core/services/cart-api.service';
import { toErrorMessage } from '@core/utils/http-error';
import { AuthStore } from './auth.store';
import { setError, setFulfilled, setPending, withRequestStatus } from './features/with-request-status.feature';

interface CartState {
  items: CartItem[];
  totalPrice: number;
}

const initialState: CartState = { items: [], totalPrice: 0 };

/**
 * The signed-in user's cart. It follows the session on its own: when the
 * user id changes it reloads, and when the user signs out it empties.
 */
export const CartStore = signalStore(
  { providedIn: 'root' },
  withState<CartState>(initialState),
  withRequestStatus(),
  withComputed(({ items }) => ({
    itemCount: computed(() => items().reduce((sum, item) => sum + item.quantity, 0)),
    isEmpty: computed(() => items().length === 0),
    /** productId → quantity, for decorating product lists. */
    quantities: computed(() => new Map(items().map((item) => [item.product._id, item.quantity]))),
  })),
  withMethods((store, api = inject(CartApiService), auth = inject(AuthStore)) => {
    const load = (userId: string) =>
      api.getCart(userId).pipe(
        tapResponse({
          next: ({ items, totalPrice }) => patchState(store, { items, totalPrice }, setFulfilled()),
          error: (err) => patchState(store, setError(toErrorMessage(err, 'Could not load your cart.'))),
        }),
      );

    /** Runs a cart mutation, then refreshes from the server (which owns the price maths). */
    const mutate = (call: (userId: string, productId: string) => ReturnType<CartApiService['add']>) =>
      rxMethod<Product>(
        pipe(
          // concatMap keeps rapid +/- clicks in order instead of dropping them.
          concatMap((product) => {
            const userId = auth.userId();
            if (!userId) return EMPTY;
            return call(userId, product._id).pipe(
              switchMap(() => load(userId)),
              tapResponse({
                next: () => undefined,
                error: (err) => patchState(store, setError(toErrorMessage(err, 'Could not update your cart.'))),
              }),
            );
          }),
        ),
      );

    return {
      /** Reloads whenever the given user id signal changes. */
      syncWithUser: rxMethod<string | null>(
        pipe(
          tap((userId) => patchState(store, userId ? setPending() : { ...initialState })),
          switchMap((userId) => (userId ? load(userId) : EMPTY)),
        ),
      ),
      reload(): void {
        const userId = auth.userId();
        if (userId) load(userId).subscribe();
      },
      add: mutate((userId, productId) => api.add(userId, productId)),
      remove: mutate((userId, productId) => api.remove(userId, productId)),
    };
  }),
  withHooks({
    onInit(store) {
      // rxMethod accepts a signal: it re-runs every time the user id changes.
      store.syncWithUser(inject(AuthStore).userId);
    },
  }),
);
