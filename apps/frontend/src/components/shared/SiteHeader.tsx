import { Link } from 'react-router-dom'
import { Ticket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/useAuth'

// Simulando um carrinho de compras simples até que tenhamos um contexto real
const useCart = () => {
  return {
    items: [] // Mock vazio por enquanto - será substituído pelo carrinho real quando disponível
  }
}

export function SiteHeader() {
  const { items = [] } = useCart()
  const { user, logout } = useAuth()
  const count = items.reduce((acc: number, i: any) => acc + (i.quantity || 0), 0)
  
  // Lógica para gerar as iniciais do usuário
  const getInitials = (firstName: string, lastName?: string) => {
    if (!firstName) return "US"
    const firstInitial = firstName[0] || ''
    const lastInitial = lastName ? lastName[0] : ''
    return (firstInitial + lastInitial).toUpperCase()
  }

  const initials = user ? getInitials(user.first_name, user.last_name) : "US"

  return (
    <header className="sticky top-0 z-30 border-b border-border/50 bg-background/80 backdrop-blur-md shadow-sm w-full max-w-full overflow-x-hidden">
      <div className="w-full max-w-full px-4 sm:px-8 lg:px-16 h-16 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl tracking-tight hover:opacity-90 hover:scale-105 transition-all duration-200 flex-shrink-0">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm hover:shadow-md transition-shadow">
            <Ticket className="h-4 w-4" />
          </span>
          <span className="text-foreground">Pulse Stage</span>
        </Link>

        <nav className="flex items-center gap-1 flex-shrink-0">
          <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-primary/10 hover:text-primary transition-all duration-200">
            <Link to="/home">Home</Link>
          </Button>
          <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-primary/10 hover:text-primary transition-all duration-200">
            <Link to="/events">Eventos</Link>
          </Button>
          <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-primary/10 hover:text-primary transition-all duration-200">
            <Link to="/create-event">Criar Evento</Link>
          </Button>
          <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-primary/10 hover:text-primary transition-all duration-200">
            <Link to="/my-tickets">Meus Ingressos</Link>
          </Button>

          {!user ? (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-primary/10 hover:text-primary transition-all duration-200 ml-2">
                <Link to="/auth/login">Entrar</Link>
              </Button>
              <Button
                asChild
                className="bg-primary hover:bg-primary/90 hover:scale-105 text-primary-foreground rounded-lg shadow-sm transition-all duration-200"
              >
                <Link to="/auth/register">Criar conta</Link>
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2 bg-card border-border/50 hover:bg-primary/10 hover:border-primary/30 hover:text-foreground transition-all duration-200 ml-2"
                >
                  <Avatar className="h-6 w-6 ring-2 ring-primary/20">
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline-block max-w-[160px] truncate text-foreground">{user.email}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border-border/50 shadow-lg min-w-48">
                <DropdownMenuItem asChild className="hover:bg-primary/10 hover:text-primary cursor-pointer transition-colors">
                  <Link to="/events">Todos os Eventos</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="hover:bg-primary/10 hover:text-primary cursor-pointer transition-colors">
                  <Link to="/create-event">Criar Evento</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="hover:bg-primary/10 hover:text-primary cursor-pointer transition-colors">
                  <Link to="/cart">Meu carrinho</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors">
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* <Button asChild variant="ghost" className="hover:bg-muted/60 relative">
            <Link to="/cart" className="relative inline-flex items-center">
              <ShoppingCart className="h-5 w-5 hover:text-primary transition-colors" />
              <span className="sr-only">Abrir carrinho</span>
              {count > 0 && (
                <Badge variant="secondary" size="sm" className="absolute -top-2 -right-2 shadow-sm">
                  {count}
                </Badge>
              )}
            </Link>
          </Button> */}
        </nav>
      </div>
    </header>
  )
}
