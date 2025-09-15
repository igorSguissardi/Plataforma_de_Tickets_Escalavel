import axios from 'axios';

// Instância genérica
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Auth (usa cookies / tokens) -> mantém credentials
export const apiAuth = axios.create({
  baseURL: import.meta.env.VITE_API_AUTH_URL,
});

// Events (não precisa credenciais por enquanto) -> remove credentials e usa base raiz
export const apiEvents = axios.create({
  baseURL: import.meta.env.VITE_API_EVENTS_URL,
  withCredentials: false,
});

// Tickets service
export const apiTickets = axios.create({
  baseURL: import.meta.env.VITE_API_TICKETS_URL,
  withCredentials: false,
});

// Booking service
export const apiBooking = axios.create({
  baseURL: import.meta.env.VITE_API_BOOKING_URL,
  withCredentials: false,
});

// Payment service
export const apiPayment = axios.create({
  baseURL: import.meta.env.VITE_API_PAYMENT_URL,
  withCredentials: false,
});