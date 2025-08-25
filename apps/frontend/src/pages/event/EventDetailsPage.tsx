import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  Star, 
  Heart, 
  Share2, 
  Ticket, 
  Shield,
  AlertCircle,
  ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface Event {
  id: string
  name: string
  description: string
  date: string
  time: string
  location: {
    name: string
    address: string
    capacity: number
  }
  price: {
    min: number
    max: number
  }
  image: string
  organizer: {
    name: string
    verified: boolean
  }
  genre: string
  rating: number
  totalSold: number
  ticketsRemaining: number
  isHighDemand: boolean
  ageRating: string
}

interface TicketType {
  id: string
  name: string
  price: number
  available: number
  description: string
  perks: string[]
}

export function EventDetailsPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState<Event | null>(null)
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFavorited, setIsFavorited] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null)

  // Simular dados do evento (em produção, viria da API)
  useEffect(() => {
    const mockEvent: Event = {
      id: eventId || '1',
      name: 'Taylor Swift | The Eras Tour',
      description: 'Prepare-se para uma experiência musical única! Taylor Swift retorna ao Brasil com sua aguardada turnê The Eras Tour, celebrando toda sua discografia em um show épico que passará por todas as suas "eras" musicais. Uma noite inesquecível com os maiores sucessos de uma das maiores artistas da atualidade.',
      date: '2025-12-15',
      time: '20:00',
      location: {
        name: 'Allianz Parque',
        address: 'Av. Francisco Matarazzo, 1705 - Água Branca, São Paulo - SP',
        capacity: 55000
      },
      price: {
        min: 180,
        max: 1200
      },
      image: '/taylor-swift-eras.jpg',
      organizer: {
        name: 'T4F Entertainment',
        verified: true
      },
      genre: 'Pop',
      rating: 4.9,
      totalSold: 52000,
      ticketsRemaining: 3000,
      isHighDemand: true,
      ageRating: 'Livre'
    }

    const mockTicketTypes: TicketType[] = [
      {
        id: '1',
        name: 'Pista Premium',
        price: 450,
        available: 150,
        description: 'Área mais próxima do palco',
        perks: ['Acesso prioritário', 'Bar exclusivo', 'Banheiros VIP']
      },
      {
        id: '2',
        name: 'Pista',
        price: 280,
        available: 800,
        description: 'Área em pé em frente ao palco',
        perks: ['Experiência completa do show']
      },
      {
        id: '3',
        name: 'Cadeira Superior',
        price: 220,
        available: 1200,
        description: 'Assentos numerados na parte superior',
        perks: ['Vista panorâmica', 'Assento garantido']
      },
      {
        id: '4',
        name: 'Arquibancada',
        price: 180,
        available: 850,
        description: 'Assentos numerados nas laterais',
        perks: ['Boa visibilidade', 'Preço acessível']
      }
    ]

    setTimeout(() => {
      setEvent(mockEvent)
      setTicketTypes(mockTicketTypes)
      setIsLoading(false)
    }, 1000)
  }, [eventId])

  const handleBuyTickets = () => {
    if (event?.isHighDemand) {
      navigate(`/events/${eventId}/queue`)
    } else {
      navigate(`/events/${eventId}/tickets`)
    }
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
              <span className="text-foreground whitespace-nowrap">{event.name}</span>
            </li>
          </ol>
        </nav>

        {/* Header */}
        <div className="mb-6 sm:mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between max-w-7xl mx-auto">
          <div className="space-y-2 sm:space-y-3 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
              {event.name}
            </h1>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">{event.genre}</Badge>
              {event.isHighDemand && (
                <Badge className="bg-destructive/10 text-destructive border-destructive/20">
                  Alta Demanda
                </Badge>
              )}
              <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">{event.ageRating}</Badge>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 text-sm text-muted-foreground mt-2">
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
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span>{event.totalSold.toLocaleString('pt-BR')} vendidos</span>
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
              <div className="h-64 sm:h-80 w-full bg-muted bg-cover bg-center" style={{ backgroundImage: `url(${event.image})` }} />
            </Card>

            {/* Descrição */}
            <Card>
              <CardHeader>
                <CardTitle>Sobre o Evento</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{event.description}</p>
              </CardContent>
            </Card>

            {/* Tipos de ingresso */}
            <Card>
              <CardHeader>
                <CardTitle>Tipos de Ingresso</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {ticketTypes.map((ticket) => (
                    <div
                      key={ticket.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${selectedTicket === ticket.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                      onClick={() => setSelectedTicket(ticket.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-foreground">{ticket.name}</h3>
                          <p className="text-sm text-muted-foreground">{ticket.description}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-foreground">{formatPrice(ticket.price)}</div>
                          <div className="text-sm text-muted-foreground">{ticket.available} disponíveis</div>
                        </div>
                      </div>
                      {ticket.perks.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-border">
                          <div className="flex flex-wrap gap-2">
                            {ticket.perks.map((perk, index) => (
                              <Badge key={index} variant="outline" className="text-xs">{perk}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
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
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm font-medium">{event.rating}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">{formatPrice(event.price.min)} - {formatPrice(event.price.max)}</div>
                  <p className="text-sm text-muted-foreground">{event.ticketsRemaining.toLocaleString('pt-BR')} ingressos restantes</p>
                </div>
                
                <Button onClick={handleBuyTickets} className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90" size="lg">
                  <Ticket className="h-5 w-5 mr-2" />
                  {event.isHighDemand ? 'Entrar na Fila' : 'Comprar Ingressos'}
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
                  <h3 className="font-semibold text-foreground">{event.location.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{event.location.address}</p>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Capacidade:</span>
                  <span className="font-medium">{event.location.capacity.toLocaleString('pt-BR')} pessoas</span>
                </div>
                <Button variant="outline" className="w-full">Ver no Mapa</Button>
              </CardContent>
            </Card>

            {/* Organizador */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Organizador</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <Users className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{event.organizer.name}</span>
                      {event.organizer.verified && (
                        <Badge variant="secondary" className="text-xs">
                          <Shield className="h-3 w-3 mr-1" />
                          Verificado
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Informações importantes */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Informações Importantes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium text-foreground">Classificação:</span>
                    <span className="text-muted-foreground ml-2">{event.ageRating}</span>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Portões abrem:</span>
                    <span className="text-muted-foreground ml-2">18:00</span>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Política de troca:</span>
                    <span className="text-muted-foreground ml-2">Não permitida</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
