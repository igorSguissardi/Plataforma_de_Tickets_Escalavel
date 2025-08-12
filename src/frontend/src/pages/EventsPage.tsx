import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchEvents, fetchEventsByGenre } from '@/api/events';
import type { Event } from '@/api/events';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Filter, Search, CalendarRange, Ticket } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Componente de card de evento
function EventCard({ event }: { event: Event }) {
  const formattedDate = event.Event_Date ? 
    format(parseISO(event.Event_Date), "dd 'de' MMMM', às' HH:mm", { locale: ptBR }) : 
    'Data não disponível';
  
  return (
    <div className="flex flex-col h-full border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow bg-card group">
      <div 
        className="h-40 sm:h-48 bg-gradient-to-br from-primary/20 to-accent/20 bg-cover bg-center relative" 
        style={event.Image_URL ? { backgroundImage: `url(${event.Image_URL})` } : {}}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
          <span className="text-white text-xs font-medium px-2 py-1 bg-primary/80 rounded-full">
            {event.Genre}
          </span>
        </div>
      </div>
      
      <div className="flex-1 p-4 sm:p-5 space-y-3 flex flex-col">
        <h3 className="font-semibold text-base sm:text-lg line-clamp-2 group-hover:text-primary transition-colors">
          {event.Name}
        </h3>
        
        <p className="text-muted-foreground text-sm line-clamp-2 flex-grow">
          {event.Description}
        </p>
        
        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
            <span className="truncate">{formattedDate}</span>
          </div>
          
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-primary/70 flex-shrink-0" />
            <span className="truncate">{event.Location?.Name || 'Local não informado'}</span>
          </div>
        </div>
        
        <Button asChild className="w-full mt-3" size="sm">
          <Link to={`/events/${event.id}`}>Ver Detalhes</Link>
        </Button>
      </div>
    </div>
  );
}

// Lista de categorias/gêneros de eventos
const GENRES = [
  "Todos",
  "Cinema",
  "Música",
  "Teatro",
  "Artes Visuais",
  "Literatura",
  "Tecnologia",
  "Educação",
  "Esportes",
  "Gastronomia",
  "Negócios",
  "Saúde",
  "Bem-estar"
];

export function EventsPage() {
  const [selectedGenre, setSelectedGenre] = useState<string>("Todos");
  const [searchTerm, setSearchTerm] = useState<string>("");
  
  // Busca eventos com base no gênero selecionado
  const { data: events, isLoading, isError } = useQuery({
    queryKey: ['events', selectedGenre],
    queryFn: () => selectedGenre === "Todos" ? fetchEvents() : fetchEventsByGenre(selectedGenre),
  });
  
  // Filtra eventos pelo termo de busca
  const filteredEvents = events ? events.filter(
    (event: Event) => 
      event.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.Description.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/90">
      {/* Área de cabeçalho com título e estatísticas */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-8 sm:py-12 overflow-hidden">
        {/* Background effect */}
        <div className="absolute top-20 right-0 -z-10 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 left-10 -z-10 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-accent/10 blur-3xl" />
        
        <div className="max-w-7xl mx-auto">
          <div className="text-center sm:text-left mb-8 sm:mb-12">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
              Descubra{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Eventos
              </span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto sm:mx-0">
              Encontre os melhores eventos para participar, se divertir e criar memórias.
            </p>
          </div>
          
          {/* Stats cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg p-3 sm:p-4 flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <CalendarRange className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Eventos Próximos</p>
                <p className="font-semibold text-sm sm:text-base">{isLoading ? '...' : filteredEvents.length}</p>
              </div>
            </div>
            
            <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg p-3 sm:p-4 flex items-center gap-3">
              <div className="bg-accent/10 p-2 rounded-lg">
                <Ticket className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Categorias</p>
                <p className="font-semibold text-sm sm:text-base">{GENRES.length - 1}</p>
              </div>
            </div>
            
            <div className="hidden md:flex bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg p-3 sm:p-4 items-center gap-3">
              <Button asChild size="sm" className="w-full text-xs sm:text-sm bg-gradient-luma-primary">
                <Link to="/create-event">Criar Novo Evento</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      
      {/* Seção de filtros e busca */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 border-y border-border/40 bg-card/30 backdrop-blur-sm sticky top-16 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            {/* Barra de busca */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar eventos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 md:w-80 pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-background/80 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            
            {/* Dropdown de filtro mobile */}
            <div className="sm:hidden">
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="w-full py-2 px-3 text-sm rounded-lg border border-border bg-background/80 focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {GENRES.map((genre) => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>
            
            {/* Botões de filtro desktop */}
            <div className="hidden sm:flex items-center gap-2 overflow-x-auto pb-1 flex-wrap">
              <div className="text-xs flex items-center mr-1 text-muted-foreground">
                <Filter className="h-3 w-3 mr-1" /> Filtrar:
              </div>
              {GENRES.map((genre) => (
                <Button
                  key={genre}
                  size="sm"
                  variant={selectedGenre === genre ? "default" : "outline"}
                  className={`text-xs py-1 h-7 ${selectedGenre === genre ? 'bg-primary hover:bg-primary/90' : ''}`}
                  onClick={() => setSelectedGenre(genre)}
                >
                  {genre}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>
      
      {/* Lista de eventos */}
      <section className="px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto">
          {/* Status de carregamento */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="border border-border rounded-lg overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Mensagem de erro */}
          {isError && (
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold text-destructive mb-2">Erro ao carregar eventos</h3>
              <p className="text-muted-foreground">
                Ocorreu um problema ao buscar os eventos. Por favor, tente novamente mais tarde.
              </p>
              <Button 
                onClick={() => window.location.reload()}
                className="mt-4"
              >
                Tentar novamente
              </Button>
            </div>
          )}
          
          {/* Eventos filtrados */}
          {!isLoading && !isError && filteredEvents && filteredEvents.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredEvents.map((event: Event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
          
          {/* Estado vazio */}
          {!isLoading && !isError && (!filteredEvents || filteredEvents.length === 0) && (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 sm:p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm || selectedGenre !== "Todos" ? "Nenhum evento encontrado" : "Nenhum evento disponível"}
              </h3>
              <p className="text-sm text-muted-foreground max-w-md">
                {searchTerm || selectedGenre !== "Todos" 
                  ? "Tente ajustar seus filtros ou buscar por outros termos."
                  : "Não há eventos cadastrados no momento. Que tal criar o primeiro?"
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                {(searchTerm || selectedGenre !== "Todos") && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedGenre("Todos");
                    }}
                  >
                    Limpar filtros
                  </Button>
                )}
                <Button asChild className="bg-gradient-luma-primary hover:opacity-90">
                  <Link to="/create-event">Criar Evento</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
