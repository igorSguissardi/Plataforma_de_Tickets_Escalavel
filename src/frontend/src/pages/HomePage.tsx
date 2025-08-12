import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Sparkles, Zap, Shield, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

// Temporary event interface
interface Event {
  id: string
  title: string
  description: string
  date: string
  location: string
  price: number
  image?: string
}

// Temporary EventCard component - Mobile optimized
function EventCard({ event }: { event: Event }) {
  return (
    <div className="border border-border rounded-lg p-4 sm:p-6 space-y-4 hover:shadow-lg transition-shadow bg-card">
      <div className="h-40 sm:h-48 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg" />
      <div className="space-y-2">
        <h3 className="font-semibold text-base sm:text-lg line-clamp-2">{event.title}</h3>
        <p className="text-muted-foreground text-sm line-clamp-2">{event.description}</p>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <span className="text-xs sm:text-sm text-muted-foreground">{new Date(event.date).toLocaleDateString('pt-BR')}</span>
          <span className="font-semibold text-sm sm:text-base">R$ {event.price.toFixed(2)}</span>
        </div>
      </div>
      <Button asChild className="w-full" size="sm">
        <Link to={`/evento/${event.id}`}>Ver Detalhes</Link>
      </Button>
    </div>
  )
}

// Temporary fetch function
async function fetchEvents(): Promise<Event[]> {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: '1',
          title: 'Festival de Música',
          description: 'Um incrível festival com os melhores artistas',
          date: '2025-09-15',
          location: 'São Paulo',
          price: 150
        },
        {
          id: '2',
          title: 'Show de Rock',
          description: 'Noite épica de rock nacional',
          date: '2025-08-20',
          location: 'Rio de Janeiro',
          price: 80
        },
        {
          id: '3',
          title: 'Teatro Musical',
          description: 'Espetáculo teatral emocionante',
          date: '2025-10-05',
          location: 'Belo Horizonte',
          price: 120
        }
      ])
    }, 1000)
  })
}

export function HomePage() {
  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: fetchEvents,
  })

  return (
    <div className="min-h-screen">
      {/* Mobile-first Hero Section */}
      <section className="relative overflow-hidden px-4 sm:px-6 lg:px-8">
        {/* Background effects - adjusted for mobile */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 h-48 w-48 sm:h-72 sm:w-72 lg:h-96 lg:w-96 rounded-full bg-primary/20 blur-3xl animate-pulse" />
          <div
            className="absolute bottom-0 right-1/4 h-48 w-48 sm:h-72 sm:w-72 lg:h-96 lg:w-96 rounded-full bg-accent/20 blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          />
        </div>

        <div className="max-w-7xl mx-auto">
          {/* Mobile Layout */}
          <div className="flex flex-col lg:hidden py-8 sm:py-12 space-y-8">
            <div className="space-y-6 text-center">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
                Eventos
                <br />
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  encantadores
                </span>
                <br />
                começam aqui.
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground max-w-md mx-auto">
                Crie uma página de evento, convide amigos e venda ingressos. Organize um evento memorável hoje.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Button
                asChild
                size="lg"
                className="text-base sm:text-lg px-6 py-3 sm:px-8 sm:py-4 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground"
              >
                <Link to="/create-event">Crie Seu Primeiro Evento</Link>
              </Button>                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="text-base sm:text-lg px-6 py-3 sm:px-8 sm:py-4 rounded-xl font-semibold border-border/50 hover:bg-card/50 bg-transparent backdrop-blur-sm"
                >
                  <Link to="/events">Explorar Eventos</Link>
                </Button>
            </div>

            {/* Features - Mobile optimized */}
            <div className="grid grid-cols-2 gap-4 pt-6">
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <span className="text-xs sm:text-sm font-medium">Fila inteligente</span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="p-3 rounded-lg bg-accent/10">
                  <Zap className="h-5 w-5 text-accent" />
                </div>
                <span className="text-xs sm:text-sm font-medium">Checkout rápido</span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <span className="text-xs sm:text-sm font-medium">Pagamento seguro</span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="p-3 rounded-lg bg-accent/10">
                  <Users className="h-5 w-5 text-accent" />
                </div>
                <span className="text-xs sm:text-sm font-medium">Alta demanda</span>
              </div>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden lg:grid lg:grid-cols-2 gap-12 lg:gap-20 items-center py-12 lg:py-20">
            <div className="space-y-8">
              <div className="space-y-6">
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
                  Eventos
                  <br />
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    encantadores
                  </span>
                  <br />
                  começam aqui.
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-lg">
                  Crie uma página de evento, convide amigos e venda ingressos. Organize um evento memorável hoje.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  asChild
                  size="lg"
                  className="text-lg px-8 py-6 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground"
                >
                  <Link to="/create-event">Crie Seu Primeiro Evento</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="text-lg px-8 py-6 rounded-xl font-semibold border-border/50 hover:bg-card/50 bg-transparent backdrop-blur-sm"
                >
                  <Link to="/events">Explorar Eventos</Link>
                </Button>
              </div>

              {/* Features - Desktop */}
              <div className="grid grid-cols-2 gap-6 pt-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Sparkles className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">Fila inteligente</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Zap className="h-5 w-5 text-accent" />
                  </div>
                  <span className="text-sm font-medium">Checkout rápido</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">Pagamento seguro</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Users className="h-5 w-5 text-accent" />
                  </div>
                  <span className="text-sm font-medium">Alta demanda</span>
                </div>
              </div>
            </div>

            {/* Desktop mockup */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-3xl blur-3xl" />
              <div className="relative bg-card/80 backdrop-blur-xl border border-border/50 rounded-3xl p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="h-8 w-24 bg-gradient-to-r from-primary to-accent rounded-full" />
                  <div className="flex gap-2">
                    <div className="h-3 w-3 rounded-full bg-muted" />
                    <div className="h-3 w-3 rounded-full bg-muted" />
                    <div className="h-3 w-3 rounded-full bg-primary" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="h-32 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted/60 rounded w-1/2" />
                  </div>
                  <div className="flex gap-2">
                    <div className="h-8 bg-primary/20 rounded-lg flex-1" />
                    <div className="h-8 bg-accent/20 rounded-lg flex-1" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Events Section - Mobile optimized */}
      <section id="eventos" className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto space-y-8 sm:space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">Próximos eventos</h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Descubra experiências únicas e conecte-se com pessoas incríveis
            </p>
          </div>

          {isLoading && (
            <div className="grid gap-4 sm:gap-6 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-64 w-full rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg sm:hidden lg:block" />
              <Skeleton className="h-64 w-full rounded-lg sm:hidden lg:block" />
              <Skeleton className="h-64 w-full rounded-lg sm:hidden lg:block" />
            </div>
          )}

          {!isLoading && events && Array.isArray(events) && events.length > 0 && (
            <div className="grid gap-4 sm:gap-6 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event: Event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}

          {!isLoading && (!events || !Array.isArray(events) || events.length === 0) && (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 sm:p-12 text-center">
              <h3 className="text-lg font-semibold">Nenhum evento disponível</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Não há eventos cadastrados no momento. Que tal criar o primeiro?
              </p>
              <Button asChild className="mt-4">
                <Link to="/create-event">Criar Evento</Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}