import { api } from '@/lib/axios'

// Buscar tipos de ingresso de um evento
export async function fetchTicketsByEvent(eventId: string) {
  const response = await api.get(`/tickets/event/${eventId}`)
  return response.data
}

// Comprar ingresso
export async function buyTicket(ticketTypeID: string, userID: string) {
  const response = await api.post('/buyTicket', {
    ticketTypeID,
    userID
  })
  return response.data
}

// Buscar ingressos do usuário
export async function fetchTicketsByUser(userId: string) {
  const response = await api.get(`/tickets/user/${userId}`)
  return response.data
}

// Buscar ingresso por ID
export async function fetchTicketById(ticketId: string) {
  const response = await api.get(`/tickets/${ticketId}`)
  return response.data
}
