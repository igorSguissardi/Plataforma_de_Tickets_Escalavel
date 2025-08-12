import { EventForm } from "@/components/events/EventForm";
import { Sparkles, CalendarDays, Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";

export function CreateEventPage() {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-gradient-to-b from-background to-background/95">
      {/* Background decorative elements */}
      <div className="absolute top-24 sm:top-32 right-4 sm:right-8 -z-10 h-32 sm:h-48 w-32 sm:w-48 rounded-full bg-primary/10 blur-3xl animate-pulse opacity-70" />
      <div 
        className="absolute top-48 sm:top-64 left-4 sm:left-8 -z-10 h-32 sm:h-48 w-32 sm:w-48 rounded-full bg-accent/10 blur-3xl animate-pulse opacity-70"
        style={{ animationDelay: "1s" }} 
      />
      
      <div className="container max-w-5xl mx-auto py-4 sm:py-8 px-3 sm:px-4">
        {/* Breadcrumbs */}
        <nav className="flex mb-4 sm:mb-6 text-xs sm:text-sm text-muted-foreground overflow-x-auto pb-1">
          <ol className="flex items-center space-x-2">
            <li>
              <Link to="/" className="hover:text-foreground transition-colors whitespace-nowrap">
                Início
              </Link>
            </li>
            <li className="flex items-center space-x-2">
              <span>/</span>
              <span className="text-foreground whitespace-nowrap">Criar Evento</span>
            </li>
          </ol>
        </nav>
        
        {/* Header */}
        <div className="space-y-3 sm:space-y-6 mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-bold">
            Criar Novo{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Evento
            </span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            Preencha os detalhes do seu evento para começar a vender ingressos. Eventos com descrições completas e imagens atrativas têm maior visibilidade.
          </p>
        </div>
        
        {/* Tips section */}
        <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-3 sm:p-4 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:space-x-3">
            <div className="bg-primary/10 p-2 rounded-lg mb-2 sm:mb-0 flex justify-center sm:block">
              <Lightbulb className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-medium mb-1 text-center sm:text-left">Dicas para seu evento</h3>
              <ul className="text-xs sm:text-sm text-muted-foreground space-y-2">
                <li className="flex items-start sm:items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent flex-shrink-0 mt-0.5 sm:mt-0" /> 
                  <span>Seja específico na descrição do evento para atrair o público certo</span>
                </li>
                <li className="flex items-start sm:items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-accent flex-shrink-0 mt-0.5 sm:mt-0" /> 
                  <span>Escolha uma data com antecedência para dar tempo de divulgação</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <EventForm />
      </div>
    </div>
  );
}
