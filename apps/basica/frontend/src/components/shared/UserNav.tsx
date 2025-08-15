// src/components/shared/UserNav.tsx

import {  LogOut } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/useAuth'

export function UserNav() {
  // 1. Buscando dados do contexto de autenticação
  const { user, logout } = useAuth()


  // Se o usuário ainda não carregou, não renderiza nada
  if (!user) {
    return null
  }

  // Lógica para gerar as iniciais do usuário
  const getInitials = (firstName: string, lastName?: string) => {
    const firstInitial = firstName?.[0] || ''
    const lastInitial = lastName?.[0] || ''
    return (firstInitial + lastInitial).toUpperCase()
  }


  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="relative h-10 w-10 rounded-full" variant="ghost">
          <Avatar className="h-10 w-10 border-2 border-primary/20">
            {/* <AvatarImage src="/path-to-user-image.png" alt="Avatar" /> */}
            <AvatarFallback className="bg-gradient-luma-primary text-primary-foreground font-semibold">
              {getInitials(user.first_name, user.last_name)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56 border-border bg-card text-card-foreground shadow-xl"
        forceMount
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="font-medium text-sm leading-none">{`${user.first_name} ${user.last_name}`}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-border" />
        
        <DropdownMenuSeparator className="bg-border" />
        <DropdownMenuItem
          className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer" // 3. Conectando a função de logout real
          onClick={() => logout()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
