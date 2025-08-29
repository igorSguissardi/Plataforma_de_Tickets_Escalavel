import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  Minus,
  Plus,
  CreditCard,
  Shield,
  Ticket,
  Timer,
  AlertCircle,
  ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { fetchTicketsByEvent, buyTicket } from '@/api/tickets'
import { useAuth } from '@/contexts/AuthContext'

interface Event {
  id: string
  name: string
  date: string
  time: string
  location: {
    name: string
    address: string
  }
  image: string
}

interface TicketType {
  id: string
  name: string
  price: number
  available: number
  description: string
  perks: string[]
  maxPerUser: number
}

interface CartItem {
  ticketId: string
  quantity: number
}

export function TicketsPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [timeRemaining, setTimeRemaining] = useState(15 * 60) // 15 minutos em segundos
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Buscar dados reais da API
  useEffect(() => {
    async function loadEventAndTickets() {
      setIsLoading(true)
      try {
        // Buscar tipos de ingresso do evento
        const tickets = await fetchTicketsByEvent(eventId!)
        setTicketTypes(tickets)
        // Se quiser buscar dados do evento, adapte aqui
        // setEvent(await fetchEvent(eventId!))
      } catch (error) {
        // Trate erro
        setTicketTypes([])
      }
      setIsLoading(false)
    }
    if (eventId) loadEventAndTickets()
  }, [eventId])

  // Timer para tempo restante de reserva
  useEffect(() => {
    if (timeRemaining <= 0) return

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Tempo esgotado - redirecionar ou limpar carrinho
          navigate(`/events/${eventId}`)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeRemaining, navigate, eventId])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const getQuantity = (ticketId: string) => {
    return cart.find(item => item.ticketId === ticketId)?.quantity || 0
  }

  const updateQuantity = (ticketId: string, newQuantity: number) => {
    const ticket = ticketTypes.find(t => t.id === ticketId)
    if (!ticket) return

    const clampedQuantity = Math.max(0, Math.min(newQuantity, Math.min(ticket.available, ticket.maxPerUser)))
    
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.ticketId === ticketId)
      
      if (clampedQuantity === 0) {
        return prevCart.filter(item => item.ticketId !== ticketId)
      }
      
      if (existingItem) {
        return prevCart.map(item =>
          item.ticketId === ticketId 
            ? { ...item, quantity: clampedQuantity }
            : item
        )
      } else {
        return [...prevCart, { ticketId, quantity: clampedQuantity }]
      }
    })
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => {
      const ticket = ticketTypes.find(t => t.id === item.ticketId)
      return total + (ticket?.price || 0) * item.quantity
    }, 0)
  }

  const getTotalQuantity = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  // Função para finalizar compra
  const [purchaseError, setPurchaseError] = useState<string | null>(null)
  const handleCheckout = async () => {
    setPurchaseError(null)
    if (!isAuthenticated || !user) {
      navigate('/auth/login')
      return
    }
    try {
      const userId = user.id
      for (const item of cart) {
        // Log para debug
        console.log('Comprando ticket:', { ticketTypeID: item.ticketId, userID: userId })
        await buyTicket(item.ticketId, userId)
      }
      // Redirecione ou atualize estado após compra
      // navigate(`/events/${eventId}/success`)
    } catch (error: any) {
      // Trate erro e mostre mensagem amigável
      if (error?.response?.data?.message) {
        setPurchaseError(error.response.data.message)
      } else {
        setPurchaseError('Não foi possível realizar a compra. Tente novamente.')
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Carregando ingressos disponíveis...</p>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h1 className="text-xl font-semibold">Evento não encontrado</h1>
          <Button onClick={() => navigate('/events')}>Voltar aos Eventos</Button>
        </div>
      </div>
    )
  }

  if (ticketTypes.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h1 className="text-xl font-semibold">Nenhum ingresso disponível para este evento</h1>
          <Button onClick={() => navigate(`/events/${eventId}`)}>Voltar ao Evento</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header fixo com timer */}
      <div className="sticky top-16 z-20 bg-background/90 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/events/${eventId}`)}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              
              <div className="hidden sm:block text-sm text-muted-foreground">
                <nav className="flex items-center gap-2">
                  <Link to="/events" className="hover:text-foreground transition-colors">
                    Eventos
                  </Link>
                  <ChevronRight className="h-4 w-4" />
                  <Link to={`/events/${eventId}`} className="hover:text-foreground transition-colors">
                    {event.name}
                  </Link>
                  <ChevronRight className="h-4 w-4" />
                  <span className="text-foreground">Ingressos</span>
                </nav>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg px-3 py-2">
                <div className="flex items-center gap-2 text-destructive font-medium text-sm">
                  <Timer className="h-4 w-4" />
                  <span>Tempo restante: {formatTime(timeRemaining)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header do evento */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
            Selecionar Ingressos
          </h1>
          
          <Card className="bg-card/50">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <h2 className="font-semibold text-lg text-foreground">{event.name}</h2>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-muted-foreground mt-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{event.location.name}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Lista de ingressos */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Tipos de Ingresso</h3>
            
            {ticketTypes.map((ticket) => {
              const quantity = getQuantity(ticket.id)
              
              return (
                <Card key={ticket.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground text-lg">{ticket.name}</h4>
                          <p className="text-muted-foreground text-sm mt-1">{ticket.description}</p>
                          
                          {ticket.perks.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {ticket.perks.map((perk, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {perk}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        <div className="text-right ml-6">
                          <div className="text-2xl font-bold text-foreground">
                            {formatPrice(ticket.price)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {ticket.available} disponíveis
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <div className="text-sm text-muted-foreground">
                          Máximo {ticket.maxPerUser} por pessoa
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(ticket.id, quantity - 1)}
                            disabled={quantity === 0}
                            className="h-8 w-8 p-0"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          
                          <span className="w-8 text-center font-medium">{quantity}</span>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(ticket.id, quantity + 1)}
                            disabled={quantity >= Math.min(ticket.available, ticket.maxPerUser)}
                            className="h-8 w-8 p-0"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Resumo do carrinho */}
          <div className="space-y-6">
            <Card className="sticky top-32">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="h-5 w-5" />
                  Resumo do Pedido
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {purchaseError && (
                  <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-destructive text-sm mb-2">
                    {purchaseError}
                  </div>
                )}
                {cart.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">
                    Nenhum ingresso selecionado
                  </p>
                ) : (
                  <>
                    <div className="space-y-3">
                      {cart.map(item => {
                        const ticket = ticketTypes.find(t => t.id === item.ticketId)
                        if (!ticket) return null
                        
                        return (
                          <div key={item.ticketId} className="flex justify-between text-sm">
                            <div>
                              <div className="font-medium">{ticket.name}</div>
                              <div className="text-muted-foreground">
                                {item.quantity}x {formatPrice(ticket.price)}
                              </div>
                            </div>
                            <div className="font-medium">
                              {formatPrice(ticket.price * item.quantity)}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    
                    <div className="border-t border-border pt-3">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">Total</span>
                        <span className="text-xl font-bold text-primary">
                          {formatPrice(getTotalPrice())}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {getTotalQuantity()} ingresso{getTotalQuantity() !== 1 ? 's' : ''}
                      </div>
                    </div>
                    
                    <div className="bg-muted/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Shield className="h-4 w-4 text-primary" />
                        <span>Compra segura</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Seus ingressos são protegidos contra fraude e você pode cancelar até 24h antes do evento.
                      </p>
                    </div>
                    
                    <Button 
                      onClick={handleCheckout}
                      className="w-full h-12 text-base font-semibold"
                      size="lg"
                      disabled={!isAuthenticated}
                    >
                      <CreditCard className="h-5 w-5 mr-2" />
                      {isAuthenticated ? 'Finalizar Compra' : 'Faça login para comprar'}
                    </Button>
                    {errorMessage && (
                      <div className="mt-4 text-destructive text-sm text-center">
                        {errorMessage}
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
