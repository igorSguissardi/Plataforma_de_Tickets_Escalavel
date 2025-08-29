import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useEffect, useState } from 'react'
import { fetchTicketsByUser } from '@/api/tickets'
import { useAuth } from '@/contexts/AuthContext'
import { 
  Ticket, 
  Calendar, 
  MapPin, 
  ArrowLeft,
  QrCode
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

// Componente do item de ingresso
function TicketListItem({ ticket }: { ticket: any }) {
  const eventDate = ticket.event?.Event_Date 
    ? format(parseISO(ticket.event.Event_Date), "dd MMM yyyy", { locale: ptBR })
    : 'Data a definir'
  
  const eventTime = ticket.event?.Event_Date 
    ? format(parseISO(ticket.event.Event_Date), "HH:mm", { locale: ptBR })
    : ''

  return (
    <div className="group p-6 bg-card border border-border/50 rounded-2xl hover:border-primary/30 hover:shadow-lg transition-all duration-300">
      <div className="flex items-start justify-between gap-6">
        {/* Informações do evento */}
        <div className="flex-1 space-y-4">
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
              {ticket.event?.Name || 'Show da Taylor Swift'}
            </h3>
            <p className="text-sm text-muted-foreground font-medium">
              {ticket.ticket_type?.type} • Setor {ticket.ticket_type?.sector}
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary/70" />
              <span>{eventDate}{eventTime && ` • ${eventTime}`}</span>
            </div>
            {ticket.event?.Location?.Name && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary/70" />
                <span className="truncate">{ticket.event.Location.Name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Preço e ação */}
        <div className="text-right space-y-4 flex-shrink-0">
          <div className="text-2xl font-bold text-primary">
            R$ {ticket.ticket_type?.price?.toFixed(2) || '0,00'}
          </div>
          
          <Button 
            onClick={() => {
              alert(`QR Code do ingresso ${ticket.ticket_id}`)
            }}
            size="sm"
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
          >
            <QrCode className="w-4 h-4 mr-2" />
            Ver QR Code
          </Button>
        </div>
      </div>
    </div>
  )
}

export function MyTicketsPage() {
  const [myTickets, setMyTickets] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/auth/login')
      return
    }
    async function loadMyTickets() {
      setIsLoading(true)
      try {
        if (!user) {
          setMyTickets([])
          return
        }
        const tickets = await fetchTicketsByUser(user.id)
        setMyTickets(tickets)
      } catch (error) {
        setMyTickets([])
      }
      setIsLoading(false)
    }
    loadMyTickets()
  }, [isAuthenticated, user, navigate])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header skeleton */}
          <div className="space-y-6 mb-12">
            <div className="flex items-center gap-4">
              <Skeleton className="h-10 w-32 rounded-xl" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-5 w-48" />
            </div>
          </div>
          
          {/* Lista skeleton */}
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="p-6 bg-card border border-border/50 rounded-2xl">
                <div className="flex items-start justify-between gap-6">
                  <div className="flex-1 space-y-4">
                    <div className="space-y-2">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                    <div className="flex gap-4">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  </div>
                  <div className="text-right space-y-4">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-10 w-32 rounded-xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="space-y-8 mb-12">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/events')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground hover:bg-primary/5 rounded-xl transition-all duration-300 -ml-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos eventos
          </Button>

          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Meus Ingressos
            </h1>
            <p className="text-xl text-muted-foreground">
              {myTickets.length === 0 
                ? 'Você ainda não possui ingressos' 
                : `${myTickets.length} ${myTickets.length === 1 ? 'ingresso' : 'ingressos'} encontrado${myTickets.length === 1 ? '' : 's'}`
              }
            </p>
          </div>
        </div>

        {myTickets.length === 0 ? (
          /* Estado vazio */
          <div className="text-center py-20">
            <div className="max-w-lg mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-muted to-muted/50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Ticket className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Nenhum ingresso encontrado</h2>
              <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
                Que tal explorar nossos eventos e garantir seu lugar em experiências incríveis?
              </p>
              <Button 
                onClick={() => navigate('/events')}
                size="lg"
                className="rounded-full px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Ticket className="w-4 h-4 mr-2" />
                Explorar Eventos
              </Button>
            </div>
          </div>
        ) : (
          /* Lista de ingressos */
          <div className="space-y-6">
            {myTickets.map((ticket, index) => (
              <div key={ticket.ticket_id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                <TicketListItem ticket={ticket} />
              </div>
            ))}
            
            {/* Botão para explorar mais eventos */}
            <div className="text-center pt-8">
              <Button 
                onClick={() => navigate('/events')}
                variant="outline"
                size="lg"
                className="rounded-full border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 px-8"
              >
                <Ticket className="w-4 h-4 mr-2" />
                Explorar Mais Eventos
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
