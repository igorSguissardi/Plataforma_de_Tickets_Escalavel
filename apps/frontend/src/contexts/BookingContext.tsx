import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { createBookingSession } from '@/api/booking'
import type { BookingSession } from '@/api/booking'
import { useAuth } from './AuthContext'

interface BookingContextType {
  currentSession: BookingSession | null
  isLoadingSession: boolean
  createSession: (eventId: string) => Promise<BookingSession | null>
  clearSession: () => void
}

const BookingContext = createContext<BookingContextType | undefined>(undefined)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [currentSession, setCurrentSession] = useState<BookingSession | null>(null)
  const [isLoadingSession, setIsLoadingSession] = useState(false)
  const { user } = useAuth()

  // Limpar sessão quando usuário faz logout
  useEffect(() => {
    if (!user) {
      setCurrentSession(null)
    }
  }, [user])

  // Verificar se a sessão expirou
  useEffect(() => {
    if (currentSession && currentSession.Expires_At) {
      const expiresAt = new Date(currentSession.Expires_At)
      const now = new Date()
      
      if (now >= expiresAt) {
        setCurrentSession(null)
      } else {
        // Configurar timer para expirar automaticamente
        const timeUntilExpiry = expiresAt.getTime() - now.getTime()
        const timer = setTimeout(() => {
          setCurrentSession(null)
        }, timeUntilExpiry)
        
        return () => clearTimeout(timer)
      }
    }
  }, [currentSession])

  const createSession = async (eventId: string): Promise<BookingSession | null> => {
    if (!user) {
      console.error('Usuário não autenticado')
      return null
    }

    setIsLoadingSession(true)
    try {
      // Gerar UUID para o ID da sessão
      const sessionId = crypto.randomUUID()
      
      // Calcular data de expiração (15 minutos a partir de agora)
      const expiresAt = new Date()
      expiresAt.setMinutes(expiresAt.getMinutes() + 15)
      
      // Data atual para Created_At
      const createdAt = new Date()
      
      // Criar sessão completa com todos os campos necessários
      const sessionPayload = {
        Id: sessionId,
        User_Id: user.id,
        Event_Id: eventId,
        Expires_At: expiresAt.toISOString(),
        Tickets: [],
        Created_At: createdAt.toISOString()
      }

      console.log('Enviando dados para criar sessão:', sessionPayload)
      
      const sessionData = await createBookingSession(sessionPayload)
      console.log('Sessão criada:', sessionData)
      
      // Extrair a sessão dos dados retornados
      const session = sessionData.data || sessionPayload
      setCurrentSession(session)
      return session
    } catch (error) {
      console.error('Erro ao criar sessão de booking:', error)
      return null
    } finally {
      setIsLoadingSession(false)
    }
  }

  const clearSession = () => {
    setCurrentSession(null)
  }

  return (
    <BookingContext.Provider value={{
      currentSession,
      isLoadingSession,
      createSession,
      clearSession
    }}>
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const context = useContext(BookingContext)
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider')
  }
  return context
}
