export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  name: string;
  role: string;
}

export interface User {
  token: string;
  name: string;
  role: string;
}
