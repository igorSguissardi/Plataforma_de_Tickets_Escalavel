import { apiPayment } from '@/lib/axios'

export interface PaymentIntentRequest {
  amount: number
  currency?: string
}

export interface PaymentIntentResponse {
  clientSecret: string
}

export interface CheckoutRequest {
  session_id: string
  user_id: string
  event_id: string
  tickets: Array<{
    Ticket_Type_Id: string
    Ticket_Id: string
  }>
}

export interface CheckoutResponse {
  clientSecret: string
  amount: number
  session_id: string
  tickets_count: number
}

/**
 * Cria um payment intent diretamente (rota atual do backend)
 */
export async function createPaymentIntent(data: PaymentIntentRequest): Promise<PaymentIntentResponse> {
  try {
    const response = await apiPayment.post('/subscription', {
      amount: data.amount,
      currency: data.currency || 'brl'
    })
    return response.data
  } catch (error: any) {
    console.error('Erro ao criar payment intent:', error)
    throw new Error(error.response?.data?.message || 'Erro ao criar pagamento')
  }
}

/**
 * Faz checkout da sessão (rota que precisa ser implementada no backend)
 */
export async function checkoutSession(data: CheckoutRequest): Promise<CheckoutResponse> {
  try {
    const response = await apiPayment.post('/checkout', data)
    return response.data
  } catch (error: any) {
    console.error('Erro no checkout da sessão:', error)
    
    // Fallback: calcular valor e usar rota de subscription atual
    const totalAmount = data.tickets.length * 5000 // R$ 50,00 por ticket (exemplo)
    const paymentIntent = await createPaymentIntent({ amount: totalAmount })
    
    return {
      clientSecret: paymentIntent.clientSecret,
      amount: totalAmount,
      session_id: data.session_id,
      tickets_count: data.tickets.length
    }
  }
}

/**
 * Calcula o valor total de uma lista de tickets
 */
export async function calculateTicketsTotal(tickets: Array<{ ticket_type_id: string, quantity: number, price: number }>): Promise<number> {
  return tickets.reduce((total, ticket) => {
    return total + (ticket.price * ticket.quantity)
  }, 0)
}
