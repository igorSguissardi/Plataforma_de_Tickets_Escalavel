import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchEventById } from '@/api/events'
import { fetchTicketsByEvent, buyTicket } from '@/api/tickets'
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Star,
  Ticket,
  Shield,
  AlertCircle,
  ArrowLeft,
  Heart,
  Share2,
  Plus,
  Minus,
  ShoppingCart,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Event as ApiEvent } from '@/api/events'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function EventDetailsPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [event, setEvent] = useState<ApiEvent | null>(null)
  const [ticketTypes, setTicketTypes] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTickets, setSelectedTickets] = useState<Record<string, number>>({})
  const cart = useCart()

  // Buscar dados do evento na API
  useEffect(() => {
    async function loadEvent() {
      setIsLoading(true)
      try {
        if (eventId) {
          const data = await fetchEventById(eventId)
          setEvent(data)
          // Buscar tipos de ingresso reais
          const tickets = await fetchTicketsByEvent(eventId)
          setTicketTypes(tickets)
        } else {
          setEvent(null)
          setTicketTypes([])
        }
      } catch (err) {
        setEvent(null)
        setTicketTypes([])
      }
      setIsLoading(false)
    }
    loadEvent()
  }, [eventId])

  const updateTicketQuantity = (ticketId: string, change: number) => {
    setSelectedTickets(prev => {
      const current = prev[ticketId] || 0
      const newValue = Math.max(0, Math.min(10, current + change)) // Limite de 10 ingressos
      if (newValue === 0) {
        const { [ticketId]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [ticketId]: newValue }
    })
  }

  const getTotalPrice = () => {
    return ticketTypes.reduce((total, ticket) => {
      const t = ticket.ticket_type || ticket
      const quantity = selectedTickets[t.ticket_type_id] || 0
      return total + (t.price * quantity)
    }, 0)
  }

  const getTotalTickets = () => {
    return Object.values(selectedTickets).reduce((sum, qty) => sum + qty, 0)
  }

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate('/auth/login')
      return
    }

    // Adiciona cada tipo de ingresso selecionado ao carrinho
    ticketTypes.forEach(ticket => {
      const t = ticket.ticket_type || ticket
      const quantity = selectedTickets[t.ticket_type_id]
      if (quantity > 0) {
        cart.addItem({
          ticket_type_id: t.ticket_type_id,
          sector: t.sector,
          type: t.type,
          price: t.price,
          quantity,
          event_id: t.event_id
        })
      }
    })

    // Redireciona diretamente para o carrinho
    navigate('/cart')
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Data a definir'
    try {
      const date = parseISO(dateString)
      return format(date, "EEEE, dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })
    } catch {
      return 'Data inválida'
    }
  }

  const formatDateShort = (dateString: string) => {
    if (!dateString) return 'Data a definir'
    try {
      const date = parseISO(dateString)
      return format(date, "dd MMM yyyy", { locale: ptBR })
    } catch {
      return 'Data inválida'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Carregando detalhes do evento...</p>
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

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        {/* Header com navegação */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/events')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos eventos
          </Button>
        </div>

        {/* Layout principal */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Coluna principal - Informações do evento */}
          <div className="lg:col-span-2 space-y-6">
            {/* Imagem do evento */}
            <div className="relative overflow-hidden rounded-2xl bg-muted shadow-lg">
              <div 
                className="h-64 sm:h-80 lg:h-96 w-full bg-cover bg-center" 
                style={event.Image_URL ? { backgroundImage: `url(${event.Image_URL})` } : { backgroundColor: '#f3f4f6' }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                
                {/* Conteúdo sobreposto */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="space-y-4">
                    {/* Badge do gênero */}
                    <Badge className="bg-primary text-primary-foreground font-medium px-3 py-1">
                      {event.Genre}
                    </Badge>
                    
                    {/* Título do evento */}
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
                      {event.Name}
                    </h1>
                    
                    {/* Informações rápidas */}
                    <div className="flex flex-wrap gap-6 text-white/90">
                      <div className="flex items-center gap-2 bg-black/20 rounded-full px-3 py-1 backdrop-blur-sm">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm font-medium">{formatDateShort(event.Event_Date)}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-black/20 rounded-full px-3 py-1 backdrop-blur-sm">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm font-medium">{event.Location?.Name}</span>
                      </div>
                      {event.Event_Date && (
                        <div className="flex items-center gap-2 bg-black/20 rounded-full px-3 py-1 backdrop-blur-sm">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm font-medium">
                            {format(parseISO(event.Event_Date), "HH:mm", { locale: ptBR })}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Informações detalhadas */}
            <div className="space-y-6">
              {/* Card principal com informações básicas */}
              <Card className="border border-primary/20 shadow-lg bg-card">
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Data e Horário */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-foreground">Data e Horário</h3>
                      </div>
                      <div className="pl-7">
                        <p className="text-foreground font-medium">{formatDate(event.Event_Date)}</p>
                        {event.Event_Date && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {format(parseISO(event.Event_Date), "EEEE", { locale: ptBR })} • {format(parseISO(event.Event_Date), "HH:mm", { locale: ptBR })}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Local */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-foreground">Local</h3>
                      </div>
                      <div className="pl-7">
                        <p className="font-medium text-foreground">{event.Location?.Name}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {event.Location?.Address_street}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {event.Location?.Address_city} - {event.Location?.Address_state}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Informações adicionais em linha */}
                  <div className="mt-6 pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                      <div className="p-3 bg-primary/5 rounded-lg">
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <Star className="w-4 h-4 text-primary" />
                          <span className="text-sm font-medium">Categoria</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{event.Genre}</p>
                      </div>
                      
                      <div className="p-3 bg-primary/5 rounded-lg">
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <Users className="w-4 h-4 text-primary" />
                          <span className="text-sm font-medium">Tipo</span>
                        </div>
                        <p className="text-sm text-muted-foreground">Evento público</p>
                      </div>
                      
                      <div className="p-3 bg-primary/5 rounded-lg">
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <Clock className="w-4 h-4 text-primary" />
                          <span className="text-sm font-medium">Duração</span>
                        </div>
                        <p className="text-sm text-muted-foreground">A definir</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Descrição do evento */}
              <Card className="border border-primary/20 shadow-lg bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    📄 Sobre o Evento
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-muted-foreground leading-relaxed text-base">
                      {event.Description}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Informações importantes */}
            </div>
          </div>

          {/* Sidebar - Compra de ingressos */}
          <div className="space-y-6">
            <Card className="sticky top-6 border border-primary/20 shadow-lg bg-card">
              <CardHeader className="pb-4 border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    🎫 <span>Ingressos Disponíveis</span>
                  </CardTitle>
                  <div className="flex gap-1">
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {ticketTypes.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Ticket className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Ingressos não disponíveis no momento</p>
                  </div>
                ) : (
                  <>
                    {/* Lista de tipos de ingresso */}
                    <div className="space-y-4">
                      {ticketTypes.map((ticket: any, idx) => {
                        const t = ticket.ticket_type || ticket;
                        const ticketId = t.ticket_type_id || `ticket-${idx}`;
                        const quantity = selectedTickets[ticketId] || 0;
                        
                        return (
                          <div key={ticketId} className="border border-border rounded-lg p-4 hover:border-primary/50 transition-colors">
                            {/* Header do ingresso */}
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex-1">
                                <h4 className="font-semibold text-foreground text-base">{t.type}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-sm text-muted-foreground">Setor {t.sector}</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xl font-bold text-primary">
                                  R$ {t.price?.toFixed ? t.price.toFixed(2) : t.price}
                                </p>
                                <p className="text-xs text-muted-foreground">por ingresso</p>
                              </div>
                            </div>
                            
                            {/* Seletor de quantidade */}
                            <div className="flex items-center justify-between bg-muted/30 rounded-lg p-3">
                              <span className="text-sm font-medium text-foreground">Quantidade:</span>
                              <div className="flex items-center gap-3">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateTicketQuantity(ticketId, -1)}
                                  disabled={quantity === 0}
                                  className="w-8 h-8 p-0 rounded-full"
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="w-8 text-center font-semibold text-base">{quantity}</span>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateTicketQuantity(ticketId, 1)}
                                  disabled={quantity >= 10}
                                  className="w-8 h-8 p-0 rounded-full"
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            
                            {/* Subtotal do item */}
                            {quantity > 0 && (
                              <div className="mt-3 pt-3 border-t border-border">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-muted-foreground">Subtotal:</span>
                                  <span className="font-semibold text-foreground">
                                    R$ {(t.price * quantity).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Resumo da compra */}
                    {getTotalTickets() > 0 && (
                      <div className="border-t pt-4 mt-6">
                        <div className="bg-primary/5 rounded-lg p-4 space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-foreground">Total de ingressos:</span>
                            <Badge variant="secondary" className="font-semibold">
                              {getTotalTickets()} {getTotalTickets() === 1 ? 'ingresso' : 'ingressos'}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center text-lg border-t pt-3">
                            <span className="font-semibold text-foreground">Valor Total:</span>
                            <span className="font-bold text-primary text-2xl">
                              R$ {getTotalPrice().toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Botão de compra */}
                    <Button
                      onClick={handleAddToCart}
                      disabled={getTotalTickets() === 0}
                      className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 shadow-md mt-4"
                      size="lg"
                    >
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      {getTotalTickets() === 0 ? 'Selecione seus ingressos' : `Adicionar ao Carrinho (${getTotalTickets()})`}
                    </Button>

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
