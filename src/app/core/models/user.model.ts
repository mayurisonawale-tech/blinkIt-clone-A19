export interface User {
  _id: string;
  userName: string;
  email?: string;
  mobile?: string;
  address?: string;
}

/** Whatever the admin login endpoint returns; stored as-is. */
export type AdminSession = Record<string, unknown>;

export interface UserAuthResponse {
  user: User;
}

export interface LoginCredentials {
  userName: string;
  password: string;
}

export interface RegisterPayload {
  userName: string;
  email: string;
  password: string;
  mobile: string;
  address: string;
}
