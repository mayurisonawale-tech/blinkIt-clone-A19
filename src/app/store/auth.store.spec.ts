import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideExperimentalZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { apiUrlInterceptor } from '@core/interceptors/api-url.interceptor';
import { environment } from '@env/environment';
import { AuthStore } from './auth.store';

describe('AuthStore', () => {
  let http: HttpTestingController;
  let router: Router;

  const setup = () => {
    TestBed.configureTestingModule({
      providers: [
        provideExperimentalZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(withInterceptors([apiUrlInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    spyOn(router, 'navigate').and.resolveTo(true);
    return TestBed.inject(AuthStore);
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('starts as a guest when nothing is stored', () => {
    const store = setup();
    expect(store.isGuest()).toBeTrue();
    expect(store.userId()).toBeNull();
  });

  it('restores a stored session', () => {
    localStorage.setItem('user', JSON.stringify({ _id: 'u1', userName: 'asha' }));
    const store = setup();
    expect(store.isUserLoggedIn()).toBeTrue();
    expect(store.userName()).toBe('asha');
  });

  it('logs in, persists the user and navigates to the return URL', () => {
    const store = setup();
    store.login({ userName: 'asha', password: 'pw', returnUrl: '/catalog/cart' });
    expect(store.isPending()).toBeTrue();

    const req = http.expectOne(`${environment.apiUrl}auth/user/login`);
    expect(req.request.body).toEqual({ userName: 'asha', password: 'pw' });
    req.flush({ user: { _id: 'u1', userName: 'asha' } });
    TestBed.flushEffects();

    expect(store.isUserLoggedIn()).toBeTrue();
    expect(store.isPending()).toBeFalse();
    expect(JSON.parse(localStorage.getItem('user')!)._id).toBe('u1');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/catalog/cart');
  });

  it('shows a friendly error on 401', () => {
    const store = setup();
    store.login({ userName: 'asha', password: 'bad', returnUrl: '/' });
    http
      .expectOne(`${environment.apiUrl}auth/user/login`)
      .flush({ message: 'nope' }, { status: 401, statusText: 'Unauthorized' });

    expect(store.isUserLoggedIn()).toBeFalse();
    expect(store.error()).toBe('Invalid username or password.');
  });

  it('admin login ends the shopper session', () => {
    localStorage.setItem('user', JSON.stringify({ _id: 'u1', userName: 'asha' }));
    const store = setup();
    store.adminLogin({ userName: 'admin', password: 'pw' });
    http.expectOne(`${environment.apiUrl}admin/login`).flush({ token: 't' });
    TestBed.flushEffects();

    expect(store.isAdminLoggedIn()).toBeTrue();
    expect(store.isUserLoggedIn()).toBeFalse();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
