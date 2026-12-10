import { computed } from '@angular/core';
import { patchState, signalStoreFeature, withComputed, withMethods, withState } from '@ngrx/signals';

export type RequestStatus = 'idle' | 'pending' | 'fulfilled' | 'error';

export interface RequestStatusState {
  requestStatus: RequestStatus;
  error: string | null;
}

/**
 * Reusable store feature: adds `requestStatus` + `error` state and
 * `isPending` / `isFulfilled` computed signals and a `resetStatus()` method
 * to any signal store.
 * Update it with `patchState(store, setPending())` and friends.
 */
export function withRequestStatus() {
  return signalStoreFeature(
    withState<RequestStatusState>({ requestStatus: 'idle', error: null }),
    withComputed(({ requestStatus }) => ({
      isPending: computed(() => requestStatus() === 'pending'),
      isFulfilled: computed(() => requestStatus() === 'fulfilled'),
    })),
    withMethods((store) => ({
      /** Clears a stale status/error, e.g. when a form is opened. */
      resetStatus(): void {
        patchState(store, setIdle());
      },
    })),
  );
}

export const setPending = (): RequestStatusState => ({ requestStatus: 'pending', error: null });
export const setFulfilled = (): RequestStatusState => ({ requestStatus: 'fulfilled', error: null });
export const setIdle = (): RequestStatusState => ({ requestStatus: 'idle', error: null });
export const setError = (error: string): RequestStatusState => ({ requestStatus: 'error', error });
