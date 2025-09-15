import { apiTickets } from '@/lib/axios'

// Buscar tipos de ingresso de um evento
export async function fetchTicketsByEvent(eventId: string) {

  const response = await apiTickets.get(`/tickets/event/${eventId}/types`)

  return response.data
}

// Comprar ingresso

export async function buyTicket(ticket_type_id: string, user_id: string) {
  const response = await apiTickets.post('/buyTicket', {
    ticket_type_id,
    user_id

  })
  return response.data
}

// Buscar ingressos do usuário
export async function fetchTicketsByUser(userId: string) {

  const response = await apiTickets.get(`/tickets/user/${userId}`)

  return response.data
}

// Buscar ingresso por ID
export async function fetchTicketById(ticketId: string) {

  const response = await apiTickets.get(`/tickets/${ticketId}`)

  return response.data
}

// Buscar inventário de ingressos por evento
export async function fetchInventoryByEvent(eventId: string) {
  const response = await apiTickets.get(`/tickets/inventory/${eventId}`)
  return response.data
}
