import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideExperimentalZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { apiUrlInterceptor } from '@core/interceptors/api-url.interceptor';
import { environment } from '@env/environment';
import { CartStore } from './cart.store';

describe('CartStore', () => {
  let http: HttpTestingController;
  const product = { _id: 'p1', productName: 'Milk', description: '1L', imageURL: '', price: 60 };

  beforeEach(() => {
    localStorage.setItem('user', JSON.stringify({ _id: 'u1', userName: 'asha' }));
    TestBed.configureTestingModule({
      providers: [
        provideExperimentalZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(withInterceptors([apiUrlInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('loads the signed-in user cart and derives counts', () => {
    const store = TestBed.inject(CartStore);
    TestBed.flushEffects();

    http.expectOne(`${environment.apiUrl}populated-cart-items/u1`).flush({
      cart: { items: [{ product, quantity: 3 }], totalPrice: 180 },
    });

    expect(store.itemCount()).toBe(3);
    expect(store.totalPrice()).toBe(180);
    expect(store.quantities().get('p1')).toBe(3);
  });

  it('adds a product, then refreshes from the server', () => {
    const store = TestBed.inject(CartStore);
    TestBed.flushEffects();
    http.expectOne(`${environment.apiUrl}populated-cart-items/u1`).flush({ cart: { items: [], totalPrice: 0 } });

    store.add(product);
    const add = http.expectOne(`${environment.apiUrl}add-to-cart`);
    expect(add.request.body).toEqual({ userId: 'u1', productId: 'p1' });
    add.flush({});
    http.expectOne(`${environment.apiUrl}populated-cart-items/u1`).flush({
      cart: { items: [{ product, quantity: 1 }], totalPrice: 60 },
    });

    expect(store.itemCount()).toBe(1);
  });
});
