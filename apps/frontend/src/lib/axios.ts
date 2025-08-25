import axios from 'axios';

// Instância genérica
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

// Auth (usa cookies / tokens) -> mantém credentials
export const apiAuth = axios.create({
  baseURL: import.meta.env.VITE_API_AUTH_URL,
  withCredentials: true,
});

// Events (não precisa credenciais por enquanto) -> remove credentials e usa base raiz
export const apiEvents = axios.create({
  baseURL: import.meta.env.VITE_API_EVENTS_URL,
  withCredentials: false,
});