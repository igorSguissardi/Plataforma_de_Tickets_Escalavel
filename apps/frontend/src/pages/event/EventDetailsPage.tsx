import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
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
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Event as ApiEvent } from '@/api/events'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'

export function EventDetailsPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [event, setEvent] = useState<ApiEvent | null>(null)
  const [ticketTypes, setTicketTypes] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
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

  const handleBuyTickets = () => {
    // Exemplo: navegação para compra (ajuste conforme sua lógica)
    navigate(`/events/${eventId}/tickets`)
  }

  const handleBuy = async (ticketTypeId: string) => {
    if (!isAuthenticated || !user) {
      navigate('/auth/login')
      return
    }
    try {
      await buyTicket(ticketTypeId, user.id)
      alert('Compra realizada com sucesso!')
      // Redirecione ou atualize estado após compra se desejar
    } catch (error) {
      alert('Erro ao realizar compra!')
    }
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
      <div className="w-full px-0 sm:px-4 lg:px-12 py-6 sm:py-10">
        {/* Breadcrumbs */}
        <nav className="flex mb-4 sm:mb-6 text-xs sm:text-sm text-muted-foreground overflow-x-auto pb-1 max-w-7xl mx-auto">
          <ol className="flex items-center space-x-2">
            <li>
              <Link to="/events" className="hover:text-foreground transition-colors whitespace-nowrap">
                Eventos
              </Link>
            </li>
            <li className="flex items-center space-x-2">
              <span>/</span>
              <span className="text-foreground whitespace-nowrap">{event.Name}</span>
            </li>
          </ol>
        </nav>

        {/* Header */}
        <div className="mb-6 sm:mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between max-w-7xl mx-auto">
          <div className="space-y-2 sm:space-y-3 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
              {event.Name}
            </h1>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">{event.Genre}</Badge>
              {/* Adicione outros badges conforme necessário */}
            </div>
            <div className="flex flex-col sm:flex-row gap-4 text-sm text-muted-foreground mt-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{formatDate(event.Event_Date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{event.Location?.Name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Grid principal */}
        <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {/* Coluna principal */}
          <div className="lg:col-span-2 space-y-8">
            {/* Imagem do evento */}
            <Card className="overflow-hidden">
              <div className="h-64 sm:h-80 w-full bg-muted bg-cover bg-center" style={{ backgroundImage: `url(${event.Image_URL})` }} />
            </Card>

            {/* Descrição */}
            <Card>
              <CardHeader>
                <CardTitle>Sobre o Evento</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{event.Description}</p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Card de compra */}
            <Card className="bg-card/90 backdrop-blur-sm border-border/50 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Ingressos disponíveis</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  {/* Adicione informações de preço e ingressos se disponíveis */}
                </div>
                <Button onClick={handleBuyTickets} className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90" size="lg">
                  <Ticket className="h-5 w-5 mr-2" />
                  Comprar Ingressos
                </Button>
              </CardContent>
            </Card>

            {/* Informações do local */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Local do Evento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-foreground">{event.Location?.Name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{event.Location?.Address_street}, {event.Location?.Address_city} - {event.Location?.Address_state}</p>
                </div>
              </CardContent>
            </Card>

            {/* Tipos de ingresso */}
            <Card>
              <CardHeader>
                <CardTitle>Tipos de Ingresso</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {ticketTypes.length === 0 ? (
                    <p className="text-muted-foreground">Nenhum ingresso disponível para este evento.</p>
                  ) : (
                    ticketTypes.map((ticket: any, idx) => {
                      const t = ticket.ticket_type || ticket;
                      if (!t) return (
                        <div key={idx} className="border rounded-lg p-4 text-destructive">Formato de ingresso inválido</div>
                      );
                      return (
                        <div key={t.ticket_type_id || idx} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-foreground">{t.type} - Setor {t.sector}</h3>
                              <p className="text-sm text-muted-foreground">{t.status || ''}</p>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-foreground">R$ {t.price?.toFixed ? t.price.toFixed(2) : t.price}</div>
                            </div>
                          </div>
                          <Button className="mt-2 w-full" onClick={() => {
                            cart.addItem({
                              ticket_type_id: t.ticket_type_id,
                              sector: t.sector,
                              type: t.type,
                              price: t.price,
                              quantity: 1,
                              event_id: t.event_id
                            });
                            navigate('/cart');
                          }}>
                            Comprar
                          </Button>
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
