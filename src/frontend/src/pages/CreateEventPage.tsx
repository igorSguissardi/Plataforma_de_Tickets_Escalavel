import { EventForm } from "@/components/events/EventForm";
// import { Sparkles, CalendarDays, Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";

export function CreateEventPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      {/* Container principal mais fluido */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Breadcrumbs */}
        <nav className="flex mb-4 sm:mb-6 text-xs sm:text-sm text-muted-foreground overflow-x-auto pb-1">
          <ol className="flex items-center space-x-2">
            <li>
              <Link to="/auth/login" className="hover:text-foreground transition-colors whitespace-nowrap">
                Login
              </Link>
            </li>
             <li className="flex items-center space-x-2">
               <span>/</span>
              <Link to="/events" className="hover:text-foreground transition-colors whitespace-nowrap">
                Eventos
              </Link>
            </li>
            <li className="flex items-center space-x-2">
              <span>/</span>
              <span className="text-foreground whitespace-nowrap">Criar Evento</span>
            </li>
          </ol>
        </nav>

        {/* Header */}
        <div className="mb-6 sm:mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 sm:space-y-3 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
              Criar Novo <span className="text-primary">Evento</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Preencha os detalhes do seu evento para começar a vender ingressos. Quanto mais completo, maior a chance de destaque.
            </p>
          </div>
        </div>

        <EventForm />
      </div>
    </div>
  );
}
