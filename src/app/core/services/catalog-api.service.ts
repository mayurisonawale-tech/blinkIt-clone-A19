import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_ENDPOINTS } from '@core/config/api-endpoints';
import {
  CategoriesResponse,
  CategoryPayload,
  ProductPayload,
  ProductsResponse,
} from '@core/models';

/** Categories and products: reads for shoppers, writes for the admin. */
@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private readonly http = inject(HttpClient);

  getCategories() {
    return this.http
      .get<CategoriesResponse>(API_ENDPOINTS.categories.list)
      .pipe(map((res) => res.categories ?? []));
  }

  addCategory(payload: CategoryPayload) {
    return this.http.post<unknown>(API_ENDPOINTS.categories.add, payload);
  }

  editCategory(id: string, payload: CategoryPayload) {
    return this.http.put<unknown>(API_ENDPOINTS.categories.edit(id), payload);
  }

  getProductsByCategory(categoryId: string) {
    return this.http
      .get<ProductsResponse>(API_ENDPOINTS.products.byCategory(categoryId))
      .pipe(map((res) => res.products ?? []));
  }

  addProduct(categoryId: string, payload: ProductPayload) {
    return this.http.post<unknown>(API_ENDPOINTS.products.add, { categoryId, ...payload });
  }

  editProduct(id: string, payload: ProductPayload) {
    return this.http.put<unknown>(API_ENDPOINTS.products.edit(id), payload);
  }
}
