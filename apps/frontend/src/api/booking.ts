import { apiBooking } from '@/lib/axios'

// Interfaces para Booking (correspondendo ao backend Go)
export interface BookingSession {
  Id: string           // UUID gerado
  User_Id: string      // ID do usuário
  Event_Id: string     // ID do evento
  Expires_At: string   // Data de expiração (15 minutos)
  Tickets: TicketsInfo[]  // Array de tickets na sessão
  Created_At: string   // Data de criação
}

export interface TicketsInfo {
  Ticket_Type_Id: string  // ID do tipo de ticket
  Ticket_Id: string      // ID específico do ticket reservado
}

export interface CreateSessionRequest {
  Id: string           // UUID da sessão
  User_Id: string      // ID do usuário
  Event_Id: string     // ID do evento
  Expires_At: string   // Data de expiração (ISO string)
  Tickets: TicketsInfo[]  // Array de tickets (inicialmente vazio)
  Created_At: string   // Data de criação (ISO string)
}

export interface AddToCartRequest {
  ticket_type_id: string
  user_id: string
  session_id: string
}

export interface RemoveFromCartRequest {
  ticket_id: string
  user_id: string
  session_id: string
}

// Criar sessão de booking
export async function createBookingSession(data: CreateSessionRequest) {
  const response = await apiBooking.post('/session', data)
  return response.data
}

// Adicionar ingresso ao carrinho da sessão
export async function addToCart(data: AddToCartRequest) {
  const response = await apiBooking.post('/add-to-cart', data)
  return response.data
}

// Remover ingresso do carrinho
export async function removeFromCart(data: RemoveFromCartRequest) {
  const response = await apiBooking.post('/remove-from-cart', data)
  return response.data
}

// Finalizar compra (checkout)
export async function checkout(sessionId: string) {
  const response = await apiBooking.post(`/checkout/${sessionId}`)
  return response.data
}
