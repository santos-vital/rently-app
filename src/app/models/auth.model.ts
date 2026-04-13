export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  cpf: string;
  phone: string;
  email: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  token: string;
}

export interface AuthUser {
  sub:  string;
  name: string;
  role: 'ADMIN' | 'USER';
  iat:  number;
  exp:  number;
}
