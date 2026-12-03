export interface AuthTokenResponse {
  accessToken: string;
  expiresIn: number;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

export interface CurrentUser extends AuthUser {
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  accessToken: string | null;
  expiresAt: number | null;
  user: AuthUser | null;
}
