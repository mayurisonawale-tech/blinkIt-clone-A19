import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_ENDPOINTS } from '@core/config/api-endpoints';
import { PopulatedCartResponse } from '@core/models';

@Injectable({ providedIn: 'root' })
export class CartApiService {
  private readonly http = inject(HttpClient);

  getCart(userId: string) {
    return this.http.get<PopulatedCartResponse>(API_ENDPOINTS.cart.populated(userId)).pipe(
      map((res) => ({
        items: (res.cart?.items ?? []).filter((item) => !!item.product),
        totalPrice: res.cart?.totalPrice ?? 0,
      })),
    );
  }

  add(userId: string, productId: string) {
    return this.http.post<unknown>(API_ENDPOINTS.cart.add, { userId, productId });
  }

  remove(userId: string, productId: string) {
    return this.http.put<unknown>(API_ENDPOINTS.cart.remove, { userId, productId });
  }
}
