import axios from 'axios';

// Instância genérica
export const api = axios.create({
  baseURL: 'http://localhost',
  withCredentials: true,
});

// Auth (usa cookies / tokens) -> mantém credentials
export const apiAuth = axios.create({
  baseURL: 'http://localhost/auth',
  withCredentials: true,
});

// Events (não precisa credenciais por enquanto) -> remove credentials e usa base raiz
export const apiEvents = axios.create({
  baseURL: 'http://localhost',
  withCredentials: false,
});