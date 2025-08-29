import { apiAuth } from '../lib/axios';

// Interface para resposta do token
export interface TokenResponse {
  access_token: string;
  token_type: string;
  user_id: string;
  is_admin: boolean;
  full_name: string;
  email: string;
}

// Interface para dados do usuário
export interface UserCreate {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  cpf?: string;
  phone?: string;
  birth_date?: string;
  is_admin?: boolean;
}

export interface UserResponse {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  cpf?: string;
  phone?: string;
  birth_date?: string;
  is_active: boolean;
  is_admin: boolean;
}

// Interface para endereço
export interface AddressCreate {
  is_default?: boolean;
  street_address: string;
  number?: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zip_code: string;
  country?: string;
}

// Funções de autenticação
export async function login(email: string, password: string): Promise<TokenResponse> {
  const formData = new FormData();
  formData.append('username', email);
  formData.append('password', password);
  const response = await apiAuth.post('/auth/token', formData);
  return response.data;
}

export async function logout(): Promise<void> {
  await apiAuth.post('/auth/logout');
}

// Funções de registro e usuário
export async function register(userData: UserCreate): Promise<{ message: string; user_id: string }> {
  const response = await apiAuth.post('/auth/registrar', userData);
  return response.data;
}

export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  const response = await apiAuth.post('/auth/solicitar-redefinicao-senha', { email });
  return response.data;
}

export async function resetPassword(token: string, new_password: string): Promise<{ message: string }> {
  const response = await apiAuth.post('/auth/redefinir-senha', { token, new_password });
  return response.data;
}

export async function getUser(userId: string): Promise<UserResponse> {
  const response = await apiAuth.get(`/auth/usuarios/${userId}`);
  return response.data;
}

export async function checkAuth(): Promise<UserResponse> {
  const response = await apiAuth.get('/auth/usuarios/me');
  return response.data;
}