import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ENDPOINTS } from '@core/config/api-endpoints';
import { AdminSession, LoginCredentials, RegisterPayload, UserAuthResponse } from '@core/models';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);

  adminLogin({ userName, password }: LoginCredentials) {
    return this.http.post<AdminSession>(API_ENDPOINTS.auth.adminLogin, { userName, password });
  }

  userLogin({ userName, password }: LoginCredentials) {
    return this.http.post<UserAuthResponse>(API_ENDPOINTS.auth.userLogin, { userName, password });
  }

  register(payload: RegisterPayload) {
    return this.http.post<UserAuthResponse>(API_ENDPOINTS.auth.userRegister, payload);
  }
}
