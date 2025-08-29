import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Search, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useEffect, useRef, useState, useCallback } from 'react'

interface Event {
  id: string
  title: string
  description: string
  date: string
  location: string
  price: number
  image?: string
}

function EventCard({ event }: { event: Event }) {
  return (
    <div className="group border border-border rounded-lg p-4 sm:p-6 space-y-4 hover:shadow-lg hover:border-primary/20 transition-all duration-300 bg-card cursor-pointer">
      <div className="h-40 sm:h-48 rounded-lg bg-muted flex items-center justify-center text-sm text-muted-foreground group-hover:bg-muted/80 transition-colors">
        Imagem
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold text-base sm:text-lg line-clamp-2 group-hover:text-primary transition-colors">{event.title}</h3>
        <p className="text-muted-foreground text-sm line-clamp-2">{event.description}</p>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <span className="text-xs sm:text-sm text-muted-foreground">{new Date(event.date).toLocaleDateString('pt-BR')}</span>
          <span className="font-semibold text-sm sm:text-base text-primary">R$ {event.price.toFixed(2)}</span>
        </div>
      </div>
      <Button asChild className="w-full group-hover:bg-primary group-hover:text-primary-foreground" size="sm" variant="outline">
        <Link to={`/events/${event.id}`}>Ver Detalhes</Link>
      </Button>
    </div>
  )
}

const MOCK_EVENTS: Event[] = [
  { id: '1', title: 'Festival de Música', description: 'Um incrível festival com os melhores artistas', date: '2025-09-15', location: 'São Paulo', price: 150 },
  { id: '2', title: 'Show de Rock', description: 'Noite épica de rock nacional', date: '2025-08-20', location: 'Rio de Janeiro', price: 80 },
  { id: '3', title: 'Teatro Musical', description: 'Espetáculo teatral emocionante', date: '2025-10-05', location: 'Belo Horizonte', price: 120 },
  { id: '4', title: 'Stand Up Comedy Night', description: 'Risos garantidos com grandes nomes', date: '2025-08-28', location: 'Curitiba', price: 60 },
  { id: '5', title: 'Corrida Noturna', description: 'Evento esportivo com experiência iluminada', date: '2025-09-02', location: 'Brasília', price: 90 },
  { id: '6', title: 'Festival Eletrônico', description: 'Line-up internacional e nacionais consagrados', date: '2025-11-11', location: 'Florianópolis', price: 210 },
  { id: '7', title: 'Orquestra Sinfônica', description: 'Concerto clássico inesquecível', date: '2025-09-30', location: 'Porto Alegre', price: 130 },
  { id: '8', title: 'Feira Gastronômica', description: 'Sabores do Brasil em um só lugar', date: '2025-08-25', location: 'Recife', price: 40 },
]

async function fetchEvents(): Promise<Event[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCK_EVENTS), 800)
  })
}

export function HomePage() {
  const { data: events, isLoading } = useQuery({ queryKey: ['events'], queryFn: fetchEvents })
  
  // Hero carousel state
  const heroSlides = (events || []).slice(0, 3)
  const [index, setIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)
  const intervalRef = useRef<number | null>(null)

  // Search and filters state
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Secondary carousel refs
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const scrollAmount = 320

  // Hero carousel handlers
  const next = useCallback(() => {
    setIndex(i => (heroSlides.length === 0 ? 0 : (i + 1) % heroSlides.length))
  }, [heroSlides.length])

  const prev = useCallback(() => {
    setIndex(i => (heroSlides.length === 0 ? 0 : (i - 1 + heroSlides.length) % heroSlides.length))
  }, [heroSlides.length])

  // Secondary carousel handlers
  const scrollLeft = () => scrollRef.current?.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
  const scrollRight = () => scrollRef.current?.scrollBy({ left: scrollAmount, behavior: 'smooth' })

  // Auto-play effect
  useEffect(() => {
    if (!autoPlay || heroSlides.length <= 1) return
    intervalRef.current = window.setInterval(next, 5000)
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current) }
  }, [autoPlay, heroSlides.length, next])

  const categories = [
    { id: 'all', label: 'Qualquer lugar' },
    { id: 'sports', label: 'Esportes' },
    { id: 'comedy', label: 'Stand Up Comedy' },
    { id: 'music', label: 'Festas e Shows' },
  ]

  return (
    <div className="min-h-screen">
      {/* Top Search & Filters */}
      <div className="px-4 sm:px-6 lg:px-8 pt-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-col items-center gap-4">
            <div className="w-full flex items-center gap-2 bg-card border border-border/60 rounded-full pl-6 pr-2 py-2 shadow-sm">
              <Search className="h-5 w-5 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar artistas, eventos ou cidades"
                className="flex-1 bg-transparent focus:outline-none text-sm md:text-base placeholder:text-muted-foreground/60"
                onKeyDown={(e) => e.key === 'Enter' && console.log('Pesquisar:', search)}
              />
              <Button size="sm" className="rounded-full px-6 hover:scale-105 transition-transform">Pesquisar</Button>
            </div>
            {/* <div className="flex flex-wrap justify-center gap-2 md:gap-3">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 md:px-5 py-2 rounded-full text-xs md:text-sm font-medium border transition-colors ${selectedCategory === cat.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border hover:bg-muted'}`}
                >
                  {cat.id === 'all' && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {cat.label}</span>}
                  {cat.id !== 'all' && cat.label}
                </button>
              ))}
            </div> */}
          </div>
        </div>
      </div>

      {/* Main Carousel */}
      <section className="relative mt-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto relative">
          <div
            className="relative h-[400px] md:h-[460px] lg:h-[520px] overflow-hidden rounded-xl md:rounded-2xl border border-border bg-muted"
            onMouseEnter={() => setAutoPlay(false)}
            onMouseLeave={() => setAutoPlay(true)}
          >
            {/* Slides */}
            <div className="absolute inset-0 flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${index * 100}%)`, width: `${heroSlides.length * 100}%` }}>
              {isLoading && (
                <div className="w-full flex items-center justify-center"><Skeleton className="h-full w-full rounded-none" /></div>
              )}
              {!isLoading && heroSlides.length === 0 && (
                <div className="w-full flex items-center justify-center flex-col gap-4 text-muted-foreground">
                  <p className="text-sm">Nenhum evento encontrado.</p>
                  <Button asChild><Link to="/events">Ver eventos</Link></Button>
                </div>
              )}
              {!isLoading && heroSlides.map(ev => (
                <div key={ev.id} className="w-full flex-shrink-0 relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/20 to-background/80" />
                  <div className="absolute inset-0 flex flex-col md:flex-row items-end md:items-center justify-start md:justify-between p-6 md:p-10 gap-6">
                    <div className="max-w-xl space-y-4 md:space-y-6">
                      <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-medium shadow">
                        Lançamento
                      </div>
                      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                        {ev.title}
                      </h2>
                      <p className="hidden sm:block text-sm md:text-base text-muted-foreground line-clamp-3">{ev.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs md:text-sm text-muted-foreground/90">
                        <span>{new Date(ev.date).toLocaleDateString('pt-BR')}</span>
                        <span>• {ev.location}</span>
                        <span>• A partir de R$ {ev.price.toFixed(2)}</span>
                      </div>
                      <div className="flex gap-3 pt-2">
                        <Button asChild size="lg" className="rounded-full px-8">
                          <Link to={`/evento/${ev.id}`}>Ver ingressos</Link>
                        </Button>
                        <Button asChild variant="outline" size="lg" className="rounded-full px-8">
                          <Link to="/events">Mais eventos</Link>
                        </Button>
                      </div>
                    </div>
                    <div className="hidden md:flex w-full md:w-[380px] lg:w-[440px] xl:w-[500px] h-48 md:h-full bg-muted rounded-lg border border-border items-center justify-center text-sm text-muted-foreground">
                      Imagem / Banner
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Nav Arrows */}
            {heroSlides.length > 1 && (
              <>
                <button 
                  onClick={prev} 
                  aria-label="Anterior" 
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/80 backdrop-blur border border-border flex items-center justify-center hover:bg-background hover:scale-110 shadow transition-all duration-200"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button 
                  onClick={next} 
                  aria-label="Próximo" 
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/80 backdrop-blur border border-border flex items-center justify-center hover:bg-background hover:scale-110 shadow transition-all duration-200"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            {/* Dots */}
            {heroSlides.length > 1 && (
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                {heroSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    className={`h-2 w-2 rounded-full transition-all duration-300 hover:scale-125 ${i === index ? 'bg-primary w-4' : 'bg-muted-foreground/30 hover:bg-muted-foreground/60'}`}
                    aria-label={`Ir para slide ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          
        </div>
      </section>

      {/* Próximos lançamentos (carrossel lateral) */}
      <section id="eventos" className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto space-y-8 sm:space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">Próximos lançamentos</h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Prepare-se para a abertura de vendas e entre na fila no horário certo.
            </p>
          </div>
          {isLoading && (
            <div className="grid gap-4 sm:gap-6 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-64 w-full rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg" />
            </div>
          )}
          {!isLoading && events && events.length > 0 && (
            <div className="relative">
              {events.length > 3 && (
                <>
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-background/0 z-10" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-background/0 z-10" />
                  <button
                    onClick={scrollLeft}
                    aria-label="Anterior"
                    className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/90 backdrop-blur border border-border items-center justify-center hover:bg-background hover:scale-110 shadow z-20 transition-all duration-200"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={scrollRight}
                    aria-label="Próximo"
                    className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/90 backdrop-blur border border-border items-center justify-center hover:bg-background hover:scale-110 shadow z-20 transition-all duration-200"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <div
                ref={scrollRef}
                className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-none py-2 px-1 md:px-4 scroll-smooth"
              >
                {events.map((event, idx) => (
                  <div 
                    key={event.id} 
                    className="snap-start min-w-[250px] sm:min-w-[300px] max-w-[320px] animate-fade-in"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <EventCard event={event} />
                  </div>
                ))}
              </div>
            </div>
          )}
          {!isLoading && (!events || events.length === 0) && (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 sm:p-12 text-center">
              <h3 className="text-lg font-semibold">Nenhum evento disponível</h3>
              <p className="text-sm text-muted-foreground mt-2">Não há eventos cadastrados no momento.</p>
              <Button asChild className="mt-4"><Link to="/events">Ver eventos</Link></Button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}