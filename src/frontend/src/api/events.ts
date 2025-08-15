import { api } from '../lib/axios';

// Definição de tipos com base na estrutura fornecida pelo backend
export interface Location {
  ID?: number;
  Name: string;
  Address_street: string;
  Address_city: string;
  Address_state: string;
  Address_zipcode: string;
  Phone: string;
}

export interface Organizer {
  ID?: number;
  Name: string;
  Contact_Email: string;
  Contact_Phone: string;
}

export interface EventCreationDTO {
  Name: string;
  Description: string;
  Event_Date: string; // ISO date string format
  Image_URL: string;
  Genre: string;
  Location: Location;
  Organizer: Organizer;
}

export interface Event extends EventCreationDTO {
  id: number;
  created_at: string;
  updated_at: string;
}

// Função para criar um novo evento
export async function createEvent(eventData: EventCreationDTO) {
  const response = await api.post('/events', eventData);
  return response.data;
}

// Função para buscar todos os eventos
export async function fetchEvents() {
  const response = await api.get('/events');
  return response.data;
}

// Função para buscar um evento pelo ID
export async function fetchEventById(id: string) {
  const response = await api.get(`/events/${id}`);
  return response.data;
}

// Função para atualizar um evento
export async function updateEvent(id: string, eventData: Partial<EventCreationDTO>) {
  const response = await api.put(`/events/${id}`, eventData);
  return response.data;
}

// Função para excluir um evento
export async function deleteEvent(id: string) {
  const response = await api.delete(`/events/${id}`);
  return response.data;
}

// Função para buscar eventos por gênero
export async function fetchEventsByGenre(genre: string) {
  const response = await api.get(`/events/genre/${genre}`);
  return response.data;
}

// Função para buscar eventos por organizador
export async function fetchEventsByOrganizer(organizerName: string) {
  const response = await api.get('/events', {
    params: { organizer: organizerName }
  });
  return response.data;
}
