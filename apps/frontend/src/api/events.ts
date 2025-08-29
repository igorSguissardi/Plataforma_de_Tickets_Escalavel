import { apiEvents } from '../lib/axios';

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

export interface TicketTypeDTO {
  Sector: string;
  Type: string;
  Price: number;
  Quantity: number;
}

export interface EventCreationDTO {
  Name: string;
  Description: string;
  Event_Date: string; // ISO date string format
  Image_URL: string;
  Genre: string;
  Location: Location;
  Organizer: Organizer;
  Tickets: TicketTypeDTO[];
}

export interface Event {
  Id: string;
  Name: string;
  Description: string;
  Event_Date: string; // ISO date string format
  Image_URL: string;
  Genre: string;
  LocationID?: number; // pode não vir no payload
  OrganizerID?: number; // pode não vir no payload
  Location: Location;
  Organizer: Organizer;
  Created_at?: string; // podem não vir
  Updated_at?: string;
}

// Função para criar um novo evento
export async function createEvent(eventData: EventCreationDTO) {
  const response = await apiEvents.post('/events/event', eventData);
  return response.data;
}

// Função para buscar todos os eventos (com transformação e tipagem)
export async function fetchEvents(): Promise<Event[]> {
  try {
    const response = await apiEvents.get('/events/events');
    const data = Array.isArray(response.data) ? response.data : [];
    // Ordena por data (mais recente primeiro) sem quebrar se data inválida
    return data
      .filter(e => !!e.Event_Date)
      .sort((a, b) => new Date(b.Event_Date).getTime() - new Date(a.Event_Date).getTime());
  } catch (err) {
    console.error('Erro ao buscar eventos', err);
    return [];
  }
}

// Função para buscar um evento pelo ID
export async function fetchEventById(id: string) {
  const response = await apiEvents.get(`/events/events/${id}`);
  return response.data;
}

// Função para atualizar um evento (quando implementado no backend)
export async function updateEvent(id: string, eventData: Partial<EventCreationDTO>) {
  const response = await apiEvents.put(`/events/events/${id}`, eventData);
  return response.data;
}

// Função para excluir um evento (quando implementado no backend)
export async function deleteEvent(id: string) {
  const response = await apiEvents.delete(`/events/events/${id}`);
  return response.data;
}

// Função para buscar eventos por gênero (implementação do lado do cliente por enquanto)
export async function fetchEventsByGenre(genre: string) {
  const events = await fetchEvents();
  return events.filter((event: Event) => event.Genre.toLowerCase().includes(genre.toLowerCase()));
}

// Função para buscar eventos por organizador (implementação do lado do cliente por enquanto)
export async function fetchEventsByOrganizer(organizerName: string) {
  const events = await fetchEvents();
  return events.filter((event: Event) => event.Organizer.Name.toLowerCase().includes(organizerName.toLowerCase()));
}
