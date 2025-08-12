// src/components/shared/SiteHeader.tsx

import { Link } from 'react-router-dom'
import { ShoppingCart, Ticket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
    <header className="sticky top-0 z-30 border-b border-border/50 bg-background/80 backdrop-blur-xl shadow-sm animate-fade-in">
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl tracking-tight hover:opacity-90 transition-opacity">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-md">
            <Ticket className="h-4 w-4" />
          </span>
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">luma</span>
        </Link>

        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-card/50">
            <Link to="/">Home</Link>
          </Button>
          
          <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-card/50 hover:text-primary">
            <Link to="/events">Eventos</Link>
          </Button>
          
          <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-card/50 hover:text-primary">
            <Link to="/create-event">Criar Evento</Link>
          </Button>

          {!user ? (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex hover:bg-card/50 hover:text-primary">
                <Link to="/auth/login">Entrar</Link>
              </Button>
              <Button
                asChild
                className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground rounded-lg shadow-md hover-lift"
              >
                <Link to="/auth/login">Criar conta</Link>
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2 bg-card/50 backdrop-blur-sm border-border/50 hover-lift"
                >
                  <Avatar className="h-6 w-6 ring-2 ring-primary/20">
                    <AvatarFallback className="text-xs bg-gradient-to-br from-primary to-accent text-primary-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline-block max-w-[160px] truncate">{user.email}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card/95 backdrop-blur-xl border-border/50 shadow-lg animate-slide-up">
                <DropdownMenuItem asChild className="hover:bg-primary/10 hover:text-primary cursor-pointer">
                  <Link to="/events">Todos os Eventos</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="hover:bg-primary/10 hover:text-primary cursor-pointer">
                  <Link to="/create-event">Criar Evento</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="hover:bg-primary/10 hover:text-primary cursor-pointer">
                  <Link to="/cart">Meu carrinho</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer hover:bg-destructive/10 hover:text-destructive">
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Button asChild variant="ghost" className="hover:bg-card/50 relative group">
            <Link to="/cart" className="relative inline-flex items-center">
              <ShoppingCart className="h-5 w-5 group-hover:text-primary transition-colors" />
              <span className="sr-only">Abrir carrinho</span>
              {count > 0 && (
                <Badge variant="gradient" size="sm" className="absolute -top-2 -right-2 shadow-sm animate-pulse-purple">
                  {count}
                </Badge>
              )}
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}
