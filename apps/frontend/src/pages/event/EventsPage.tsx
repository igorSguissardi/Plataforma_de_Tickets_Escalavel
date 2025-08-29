import { useState, useRef, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchEvents } from '@/api/events'
import type { Event } from '@/api/events'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from 'react-router-dom'
import { MapPin, CalendarDays, Trophy, Music, Clapperboard, Smile, UtensilsCrossed, Star, ChevronLeft, ChevronRight, Search, Filter } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale';

// Cartão do evento (estilo vitrine melhorado)
function HorizontalEventCard({ event }: { event: Event }) {
  const dateStr = event.Event_Date ? format(parseISO(event.Event_Date), "dd MMM", { locale: ptBR }) : 'Data em breve'
  const hourStr = event.Event_Date ? format(parseISO(event.Event_Date), "HH:mm", { locale: ptBR }) : ''
  
  return (
    <div className="group w-full md:w-[280px] lg:w-[320px] flex-shrink-0 snap-start rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02]">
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
        
        {/* Badge de gênero melhorado */}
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

// Coleção (categoria explorável)
interface Collection { key: string; label: string; icon: React.ComponentType<{ className?: string }> }
const COLLECTIONS: Collection[] = [
  { key: 'music', label: 'Festas e Shows', icon: Music },
  { key: 'comedy', label: 'Stand Up', icon: Smile },
  { key: 'theater', label: 'Teatro', icon: Clapperboard },
  { key: 'sports', label: 'Esportes', icon: Trophy },
  { key: 'gastronomy', label: 'Gastronomia', icon: UtensilsCrossed },
  { key: 'destaques', label: 'Destaques', icon: Star },
]

function CollectionCard({ c, active, onClick }: { c: Collection; active: boolean; onClick: () => void }) {
  const Icon = c.icon
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-[160px] h-[120px] rounded-2xl border-2 text-center flex-shrink-0 snap-start transition-all duration-300 bg-gradient-to-br hover:scale-105 hover:shadow-lg ${
        active 
          ? 'border-primary shadow-xl bg-gradient-to-br from-primary/10 via-primary/5 to-primary/10 text-primary scale-105' 
          : 'border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/40 from-card to-card/80'
      }`}
    >
      <div className={`p-3 rounded-full mb-3 transition-all duration-300 ${
        active 
          ? 'bg-primary/20 text-primary' 
          : 'bg-muted/50 text-muted-foreground group-hover:bg-primary/10'
      }`}>
        <Icon className={`h-8 w-8 transition-colors duration-300 ${active ? 'text-primary' : 'text-muted-foreground'}`} />
      </div>
      <span className={`text-sm font-semibold leading-tight px-3 transition-colors duration-300 ${active ? 'text-primary' : 'text-foreground'}`}>
        {c.label}
      </span>
    </button>
  )
}

export function EventsPage() {
  const { data: events, isLoading, isError } = useQuery({ queryKey: ['events'], queryFn: fetchEvents })
  const [search, setSearch] = useState('')
  const [collection, setCollection] = useState<string>('all')

  const filtered = useMemo(() => {
    if (!events) return []
    return events.filter((e: Event) => {
      const text = `${e.Name} ${e.Description} ${e.Location?.Name || ''}`.toLowerCase()
      const matchesText = text.includes(search.toLowerCase())
      const matchesCollection = collection === 'all' || e.Genre.toLowerCase().includes(collection)
      return matchesText && matchesCollection
    })
  }, [events, search, collection])

  // Refs e navegação horizontal
  const collRef = useRef<HTMLDivElement>(null)
  
  // Função para scroll horizontal
  const scrollCollection = (direction: 1 | -1) => {
    if (collRef.current) {
      collRef.current.scrollBy({ left: direction * 280, behavior: 'smooth' })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="px-4 sm:px-6 lg:px-8 pt-5 pb-16 max-w-7xl mx-auto space-y-10">
        
        {/* Header com busca melhorado */}
        <section className="space-y-8">
          <div className="text-center space-y-6">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent tracking-tight">
                Descubra Eventos Incríveis
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-light leading-relaxed">
                Encontre experiências únicas, shows inesquecíveis e momentos especiais na sua cidade
              </p>
            </div>
            
            {/* Estatísticas rápidas */}
          </div>
          
          {/* Barra de busca melhorada */}
          <div className="max-w-3xl mx-auto">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-xl opacity-50 group-hover:opacity-70 transition-opacity duration-300"></div>
              <div className="relative bg-background/80 backdrop-blur-sm border-2 border-border/50 rounded-full p-2 shadow-xl">
                <div className="flex items-center">
                  <div className="flex items-center flex-1 pl-4">
                    <Search className="h-5 w-5 text-muted-foreground mr-3" />
                    <Input
                      type="text"
                      placeholder="Buscar por evento, artista, local..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="border-0 bg-transparent text-base placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:ring-offset-0 h-12"
                    />
                  </div>
                  {search && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearch('')}
                      className="text-muted-foreground hover:text-foreground h-10 w-10 rounded-full mr-2"
                    >
                      ×
                    </Button>
                  )}
                  <Button 
                    size="lg" 
                    className="rounded-full px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Buscar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Coleções/Categorias melhoradas */}
        <section aria-labelledby="colecoes-title" className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h2 id="colecoes-title" className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                Explore por categoria
              </h2>
              <p className="text-muted-foreground">Encontre eventos do seu estilo</p>
            </div>
            <div className="flex gap-1">
              <div className="hidden sm:flex gap-2">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-10 w-10 rounded-full border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300" 
                  onClick={()=>scrollCollection(-1)} 
                  aria-label="Voltar coleções"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-10 w-10 rounded-full border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300" 
                  onClick={()=>scrollCollection(1)} 
                  aria-label="Avançar coleções"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
          <div className="relative">
            <div ref={collRef} className="flex gap-6 overflow-x-auto scrollbar-none snap-x snap-mandatory py-4 pb-6" aria-label="Coleções">
              <CollectionCard c={{ key: 'all', label: 'Todos', icon: Star }} active={collection==='all'} onClick={()=>setCollection('all')} />
              {COLLECTIONS.map(c => (
                <CollectionCard key={c.key} c={c} active={collection===c.key} onClick={()=>setCollection(c.key)} />
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-background to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent z-10" />
          </div>
        </section>

        {/* Lista de eventos melhorada */}
        <section aria-labelledby="events-title" className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 id="events-title" className="text-3xl md:text-4xl font-bold">
                {collection === 'all' ? 'Todos os eventos' : COLLECTIONS.find(c => c.key === collection)?.label}
              </h2>
              <div className="flex items-center gap-4">
                <span className="text-lg text-muted-foreground font-medium">
                  {filtered.length} evento{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
                </span>
                {search && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>•</span>
                    <span>Buscando por "{search}"</span>
                  </div>
                )}
              </div>
            </div>
            {search && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => setSearch('')}
                className="rounded-full px-6 border-2 hover:border-primary/50 transition-all duration-300"
              >
                Limpar busca
              </Button>
            )}
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_,i)=>(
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
          ) : isError ? (
            <div className="text-center py-20">
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Filter className="w-10 h-10 text-destructive" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Ops! Algo deu errado</h3>
                <p className="text-muted-foreground mb-6 text-lg">Não foi possível carregar os eventos. Tente novamente em alguns instantes.</p>
                <Button 
                  onClick={() => window.location.reload()} 
                  size="lg"
                  className="rounded-full px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Tentar novamente
                </Button>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="max-w-lg mx-auto">
                <div className="w-20 h-20 bg-gradient-to-br from-muted to-muted/50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Search className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Nenhum evento encontrado</h3>
                <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
                  {search 
                    ? `Não encontramos eventos para "${search}". Que tal tentar uma busca diferente?`
                    : 'Ajuste os filtros ou explore outras categorias para descobrir eventos incríveis.'
                  }
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  {search && (
                    <Button 
                      onClick={() => setSearch('')} 
                      variant="outline" 
                      size="lg"
                      className="rounded-full px-8 border-2 hover:border-primary/50 transition-all duration-300"
                    >
                      Limpar busca
                    </Button>
                  )}
                  <Button 
                    onClick={() => { setSearch(''); setCollection('all') }} 
                    size="lg"
                    className="rounded-full px-8 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Ver todos os eventos
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((ev: Event, index) => (
                <div key={ev.Id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                  <HorizontalEventCard event={ev} />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
