import { useState, useRef, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchEvents } from '@/api/events'
import type { Event } from '@/api/events'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from 'react-router-dom'
import { MapPin, CalendarDays, Trophy, Music, Clapperboard, Smile, UtensilsCrossed, Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, parseISO, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale';

// Cartão do evento (estilo vitrine horizontal)
function HorizontalEventCard({ event }: { event: Event }) {
  const dateStr = event.Event_Date ? format(parseISO(event.Event_Date), "dd MMM", { locale: ptBR }) : 'Data em breve'
  const hourStr = event.Event_Date ? format(parseISO(event.Event_Date), "HH:mm", { locale: ptBR }) : ''
  return (
    <div className="group w-full md:w-[250px] lg:w-[280px] flex-shrink-0 snap-start rounded-lg border border-border bg-card overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="relative h-36 bg-muted bg-cover bg-center" style={event.Image_URL ? { backgroundImage: `url(${event.Image_URL})` } : {}}>
        <div className="absolute inset-0 bg-black/5 group-hover:bg-black/10 transition-colors" />
        {event.Genre && (
          <div className="absolute bottom-2 left-2 bg-primary/90 text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-full">
            <span className="truncate">{event.Genre}</span>
          </div>
        )}
      </div>
      <div className="p-3 sm:p-4 space-y-2 flex flex-col h-[150px]">
        <h3 className="text-sm font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors">{event.Name}</h3>
        <div className="space-y-2 text-xs text-muted-foreground flex-1">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
            <span className="truncate">{dateStr}{hourStr && ` • ${hourStr}`}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
            <span className="truncate">{event.Location?.Name || 'Local a definir'}</span>
          </div>
        </div>
        <Button asChild size="sm" className="h-9 text-xs w-full bg-primary hover:bg-primary/90 rounded-full">
          <Link to={`/events/${event.ID}`}>Confira</Link>
        </Button>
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
      className={`flex flex-col items-center justify-center w-[130px] h-[100px] rounded-lg border text-center flex-shrink-0 snap-start transition-colors bg-card hover:border-primary/60 ${active ? 'border-primary shadow-sm' : 'border-border'}`}
    >
      <Icon className="h-6 w-6 mb-2 text-primary" />
      <span className="text-xs font-medium leading-tight px-2">{c.label}</span>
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

  const trending = filtered.slice(0, 12)
  const today = filtered.filter((e: Event) => e.Event_Date && isToday(parseISO(e.Event_Date))).slice(0, 12)

  // Refs e navegação horizontal
  const collRef = useRef<HTMLDivElement>(null)
  const trendingRef = useRef<HTMLDivElement>(null)
  const todayRef = useRef<HTMLDivElement>(null)
  
  // Função para scroll horizontal
  const scrollCollection = (direction: 1 | -1) => {
    if (collRef.current) {
      collRef.current.scrollBy({ left: direction * 280, behavior: 'smooth' })
    }
  }
  
  const scrollTrending = (direction: 1 | -1) => {
    if (trendingRef.current) {
      trendingRef.current.scrollBy({ left: direction * 280, behavior: 'smooth' })
    }
  }
  
  const scrollToday = (direction: 1 | -1) => {
    if (todayRef.current) {
      todayRef.current.scrollBy({ left: direction * 280, behavior: 'smooth' })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Barra de busca fixa simples */}
      {/* <div className="sticky top-16 z-20 border-b border-border/50 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col gap-2">
          <div className="relative w-full max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar experiências"
              className="w-full h-11 rounded-full bg-card border border-border pl-11 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/60"
              aria-label="Buscar eventos"
            />
          </div>  
        </div>
      </div> */}

      <main className="px-4 sm:px-6 lg:px-8 pt-5 pb-16 max-w-7xl mx-auto space-y-10">
        {/* Coleções */}
        <section aria-labelledby="colecoes-title" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="colecoes-title" className="text-xl font-semibold">Explore nossas coleções</h2>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-xs font-medium text-primary">Ver tudo</Button>
              <div className="hidden sm:flex gap-1.5">
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={()=>scrollCollection(-1)} aria-label="Voltar coleções">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={()=>scrollCollection(1)} aria-label="Avançar coleções">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          <div className="relative">
            <div ref={collRef} className="flex gap-3 overflow-x-auto scrollbar-none snap-x snap-mandatory py-1 pb-2" aria-label="Coleções">
              <CollectionCard c={{ key: 'all', label: 'Todos', icon: Star }} active={collection==='all'} onClick={()=>setCollection('all')} />
              {COLLECTIONS.map(c => (
                <CollectionCard key={c.key} c={c} active={collection===c.key} onClick={()=>setCollection(c.key)} />
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-background to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-background to-transparent" />
          </div>
        </section>

        {/* Trending / mais comprados */}
        <section aria-labelledby="trending-title" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="trending-title" className="text-xl font-semibold">Eventos mais comprados nas últimas 24h</h2>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-xs font-medium text-primary">Ver tudo</Button>
              <div className="hidden sm:flex gap-1.5">
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => scrollTrending(-1)} aria-label="Anterior">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => scrollTrending(1)} aria-label="Próximo">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-full flex-shrink-0">
                  <Skeleton className="h-36 w-full rounded-lg mb-3" />
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-2/3 mb-2" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <p className="text-sm text-destructive">Erro ao carregar eventos.</p>
          ) : trending.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum evento disponível.</p>
          ) : (
            <div className="relative">
              <div ref={trendingRef} className="grid grid-cols-2 gap-3 sm:flex sm:gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory pb-1" aria-label="Eventos em destaque">
                {trending.map((ev: Event) => <HorizontalEventCard key={ev.ID} event={ev} />)}
              </div>
            </div>
          )}
        </section>

        {/* Hoje */}
        <section aria-labelledby="today-title" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="today-title" className="text-xl font-semibold">O que fazer hoje</h2>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-xs font-medium text-primary">Ver tudo</Button>
              <div className="hidden sm:flex gap-1.5">
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => scrollToday(-1)} aria-label="Anterior">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => scrollToday(1)} aria-label="Próximo">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {[...Array(4)].map((_,i)=>(
                <div key={i} className="w-full flex-shrink-0">
                  <Skeleton className="h-36 w-full rounded-lg mb-3" />
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-2/3 mb-2" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ))}
            </div>
          ) : today.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum evento acontecendo hoje.</p>
          ) : (
            <div className="relative">
              <div ref={todayRef} className="grid grid-cols-2 gap-3 sm:flex sm:gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory pb-1" aria-label="Eventos de hoje">
                {today.map((ev: Event) => <HorizontalEventCard key={ev.ID} event={ev} />)}
              </div>
            </div>
          )}
        </section>

        {/* Lista completa (grid) - abaixo das seções */}
        <section aria-labelledby="all-title" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="all-title" className="text-xl font-semibold">Todos os eventos</h2>
            <span className="text-xs text-muted-foreground">{filtered.length} resultados</span>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
              {[...Array(8)].map((_,i)=>(
                <div key={i} className="border border-border rounded-lg overflow-hidden">
                  <Skeleton className="h-32 sm:h-36 w-full" />
                  <div className="p-3 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-2/3" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <p className="text-sm text-destructive">Erro ao carregar eventos.</p>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-10 text-center">
              <h3 className="font-semibold mb-2">Nenhum evento encontrado</h3>
              <p className="text-sm text-muted-foreground">Ajuste a busca ou escolha outra coleção.</p>
              <Button onClick={()=>{ setSearch(''); setCollection('all') }} className="mt-4" variant="outline">Limpar filtros</Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
              {filtered.map((ev: Event) => <HorizontalEventCard key={ev.ID} event={ev} />)}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
