import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchEvents } from '@/api/events'
import type { Event } from '@/api/events'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from 'react-router-dom'
import { Search, MapPin, CalendarDays, ArrowRight, Ticket, Music, Trophy, Clapperboard, UtensilsCrossed } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

// Card de evento em destaque para o hero
function HeroEventCard({ event }: { event: Event }) {
  const dateStr = event.Event_Date ? format(parseISO(event.Event_Date), "dd MMM", { locale: ptBR }) : 'Data em breve'
  
  return (
    <div className="group relative h-[320px] rounded-2xl overflow-hidden bg-card border border-border/50 hover:border-primary/30 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl">
      <img 
        src={event.Image_URL || '/concert-stage.png'}
        alt={event.Name}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        onError={(e) => {
          if (e.currentTarget.src !== '/concert-stage.png') {
            e.currentTarget.src = '/concert-stage.png';
          }
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      
      {/* Badge */}
      {event.Genre && (
        <div className="absolute top-4 left-4 bg-primary/90 backdrop-blur-md text-primary-foreground text-xs font-medium px-3 py-1.5 rounded-full border border-white/20">
          {event.Genre}
        </div>
      )}
      
      {/* Conteúdo */}
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <div className="space-y-3">
          <h3 className="text-xl font-bold line-clamp-2 group-hover:text-primary-foreground/90 transition-colors">
            {event.Name}
          </h3>
          <div className="flex items-center gap-4 text-sm text-white/80">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              <span>{dateStr}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              <span className="truncate">{event.Location?.Name || 'Local a definir'}</span>
            </div>
          </div>
          <Button asChild size="sm" className="w-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 hover:scale-105 transition-all duration-300">
            <Link to={`/events/${event.Id}`}>
              Ver Detalhes
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

// Card moderno de categoria
function CategoryCard({ icon: Icon, title, description, href, color }: { 
  icon: any, 
  title: string, 
  description: string, 
  href: string,
  color: string 
}) {
  return (
    <Link 
      to={href}
      className="group relative p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/30 transition-all duration-500 hover:scale-105 hover:shadow-xl"
    >
      <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <ArrowRight className="h-5 w-5 text-primary" />
      </div>
    </Link>
  )
}

// Componente do cartão de evento moderno
function ModernEventCard({ event }: { event: Event }) {
  const dateStr = event.Event_Date ? format(parseISO(event.Event_Date), "dd MMM", { locale: ptBR }) : 'Data em breve'
  const hourStr = event.Event_Date ? format(parseISO(event.Event_Date), "HH:mm", { locale: ptBR }) : ''
  
  return (
    <div className="group w-full rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02]">
      <div className="relative h-48 bg-muted overflow-hidden">
        <img 
          src={event.Image_URL || '/concert-stage.png'}
          alt={event.Name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          onError={(e) => {
            if (e.currentTarget.src !== '/concert-stage.png') {
              e.currentTarget.src = '/concert-stage.png';
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        
        {/* Badge de gênero */}
        {event.Genre && (
          <div className="absolute top-3 left-3 bg-gradient-to-r from-primary via-primary to-primary/80 text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
            <span className="truncate">{event.Genre}</span>
          </div>
        )}
        
        {/* Data no canto inferior */}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center justify-between">
            <div className="text-white text-sm flex items-center gap-2 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1">
              <CalendarDays className="h-3.5 w-3.5" />
              <span className="font-medium">{dateStr}{hourStr && ` • ${hourStr}`}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-5 space-y-4 flex flex-col h-[160px]">
        <h3 className="font-bold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-300">
          {event.Name}
        </h3>
        
        <div className="flex items-start gap-2 text-sm text-muted-foreground flex-1">
          <MapPin className="h-4 w-4 text-primary/70 flex-shrink-0 mt-0.5" />
          <span className="line-clamp-2 leading-relaxed">{event.Location?.Name || 'Local a definir'}</span>
        </div>
        
        <div className="flex items-center gap-3 pt-2">
          <Button asChild size="sm" className="flex-1 h-10 text-sm font-semibold bg-gradient-to-r from-primary via-primary to-primary/90 hover:from-primary/90 hover:via-primary/80 hover:to-primary/70 rounded-xl shadow-md hover:shadow-lg transition-all duration-300">
            <Link to={`/events/${event.Id}`}>
              Ver Detalhes
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

export function HomePage() {
  const { data: events, isLoading, isError } = useQuery({ queryKey: ['events'], queryFn: fetchEvents })
  const [search, setSearch] = useState('')

  const heroEvents = events?.slice(0, 4) || []
  const featuredEvents = events?.slice(4, 10) || []

  // Dados das categorias
  const categories = [
    {
      icon: Music,
      title: "Shows & Festivais",
      description: "Os melhores shows e festivais de música da cidade",
      href: "/events?category=music",
      color: "bg-gradient-to-br from-purple-500 to-pink-600"
    },
    {
      icon: Trophy,
      title: "Esportes",
      description: "Jogos, campeonatos e eventos esportivos",
      href: "/events?category=sports",
      color: "bg-gradient-to-br from-green-500 to-emerald-600"
    },
    {
      icon: Clapperboard,
      title: "Teatro & Arte",
      description: "Peças teatrais, exposições e eventos culturais",
      href: "/events?category=theater",
      color: "bg-gradient-to-br from-blue-500 to-cyan-600"
    },
    {
      icon: UtensilsCrossed,
      title: "Gastronomia",
      description: "Festivais gastronômicos e experiências culinárias",
      href: "/events?category=food",
      color: "bg-gradient-to-br from-orange-500 to-red-600"
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-7xl mx-auto">
        
        {/* Hero Section modernizado */}
        <section className="px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <div className="text-center space-y-8">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent tracking-tight">
                Descubra Eventos Incríveis
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-light leading-relaxed">
                Conecte-se com experiências únicas, shows inesquecíveis e momentos especiais na sua cidade
              </p>
            </div>
            
            {/* Barra de busca elegante */}
            <div className="max-w-2xl mx-auto">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity duration-300"></div>
                <div className="relative bg-background/80 backdrop-blur-sm border-2 border-border/50 rounded-2xl p-3 shadow-xl">
                  <div className="flex items-center gap-3">
                    <Search className="h-5 w-5 text-muted-foreground ml-3" />
                    <Input
                      type="text"
                      placeholder="Buscar eventos, artistas ou locais..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="border-0 bg-transparent text-base placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:ring-offset-0 h-12 flex-1"
                    />
                    <Button 
                      size="lg" 
                      className="rounded-xl px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300 shrink-0"
                      onClick={() => console.log('Buscar:', search)}
                    >
                      Buscar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Grid de eventos em destaque no hero */}
        {!isLoading && heroEvents.length > 0 && (
          <section className="px-4 sm:px-6 lg:px-8 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {heroEvents.map((event: Event, index) => (
                <div key={event.Id} className="animate-fade-in" style={{ animationDelay: `${index * 150}ms` }}>
                  <HeroEventCard event={event} />
                </div>
              ))}
            </div>
          </section>
        )}

        

        {/* Quick Actions modernos */}
        <section className="px-4 sm:px-6 lg:px-8 pb-12">
          <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 rounded-3xl p-8 text-center space-y-6">
            <div className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold">Pronto para começar?</h2>
              <p className="text-muted-foreground text-lg">Descubra todos os eventos disponíveis ou acesse seus ingressos</p>
            </div>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button asChild size="lg" className="rounded-full px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300">
                <Link to="/events">
                  <Ticket className="h-4 w-4 mr-2" />
                  Ver Todos os Eventos
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300">
                <Link to="/my-tickets">
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Meus Ingressos
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Mais eventos */}
        {featuredEvents.length > 0 && (
          <section className="px-4 sm:px-6 lg:px-8 pb-16 space-y-10">
            <div className="text-center space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold">Mais Eventos para Você</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Outras opções incríveis que podem interessar você
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredEvents.map((event: Event, index) => (
                <div key={event.Id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                  <ModernEventCard event={event} />
                </div>
              ))}
            </div>

            <div className="text-center">
              <Button asChild size="lg" className="rounded-full px-12 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300">
                <Link to="/events">
                  Ver Todos os Eventos
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </section>
        )}

        {/* Loading State */}
        {isLoading && (
          <section className="px-4 sm:px-6 lg:px-8 pb-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-[320px] rounded-2xl border border-border/50 bg-card overflow-hidden">
                  <Skeleton className="h-full w-full" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="border border-border/50 rounded-2xl overflow-hidden bg-card">
                  <Skeleton className="h-48 w-full" />
                  <div className="p-5 space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-10 w-full rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty State modernizado */}
        {!isLoading && !isError && (!events || events.length === 0) && (
          <section className="px-4 sm:px-6 lg:px-8 pb-16">
            <div className="text-center py-20">
              <div className="max-w-lg mx-auto">
                <div className="w-20 h-20 bg-gradient-to-br from-muted to-muted/50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Ticket className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Nenhum evento disponível</h3>
                <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
                  Não há eventos cadastrados no momento. Volte em breve para descobrir experiências incríveis!
                </p>
                <Button asChild size="lg" className="rounded-full px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300">
                  <Link to="/events">Explorar Eventos</Link>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Error State modernizado */}
        {isError && (
          <section className="px-4 sm:px-6 lg:px-8 pb-16">
            <div className="text-center py-20">
              <div className="max-w-lg mx-auto">
                <div className="w-20 h-20 bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Search className="w-10 h-10 text-destructive" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Erro ao carregar eventos</h3>
                <p className="text-muted-foreground mb-8 text-lg leading-relaxed">Não foi possível carregar os eventos. Tente novamente.</p>
                <Button 
                  onClick={() => window.location.reload()} 
                  size="lg"
                  className="rounded-full px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Tentar novamente
                </Button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}