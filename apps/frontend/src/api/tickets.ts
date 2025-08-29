import { api } from '@/lib/axios'

// Buscar tipos de ingresso de um evento
export async function fetchTicketsByEvent(eventId: string) {

  const response = await api.get(`/tickets/tickets/event/${eventId}/types`)

  return response.data
}

// Comprar ingresso

export async function buyTicket(ticket_type_id: string, user_id: string) {
  const response = await api.post('/tickets/buyTicket', {
    ticket_type_id,
    user_id

  })
  return response.data
}

// Buscar ingressos do usuário
export async function fetchTicketsByUser(userId: string) {

  const response = await api.get(`/tickets/tickets/user/${userId}`)

  return response.data
}

// Buscar ingresso por ID
export async function fetchTicketById(ticketId: string) {

  const response = await api.get(`/tickets/tickets/${ticketId}`)

  return response.data
}
