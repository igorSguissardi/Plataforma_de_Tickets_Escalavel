import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Clock, Users, Shield, Star, Timer, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

interface QueueInfo {
  position: number
  estimatedWaitTime: string
  totalInQueue: number
  eventName: string
  eventDate: string
  eventLocation: string
  eventImage?: string
  isActive: boolean
}

export function QueuePage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const [queueInfo, setQueueInfo] = useState<QueueInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())

  // Simular dados da fila (em produção, viria da API)
  useEffect(() => {
    const mockQueueInfo: QueueInfo = {
      position: Math.floor(Math.random() * 50000) + 1000,
      estimatedWaitTime: "15-20 min",
      totalInQueue: 52847,
      eventName: "Taylor Swift | The Eras Tour",
      eventDate: "15 de Dezembro, 2025",
      eventLocation: "Allianz Parque, São Paulo",
      eventImage: "/taylor-swift-eras.jpg",
      isActive: true
    }

    setTimeout(() => {
      setQueueInfo(mockQueueInfo)
      setIsLoading(false)
    }, 1500)
  }, [eventId])

  // Atualizar relógio a cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Simular progresso na fila
  useEffect(() => {
    if (!queueInfo || !queueInfo.isActive) return

    const interval = setInterval(() => {
      setQueueInfo(prev => {
        if (!prev || prev.position <= 1) return prev
        
        const newPosition = Math.max(1, prev.position - Math.floor(Math.random() * 50) - 10)
        
        // Se chegou na posição 1, redirecionar para a página de compra
        if (newPosition <= 1) {
          setTimeout(() => {
            navigate(`/events/${eventId}/tickets`)
          }, 2000)
          return { ...prev, position: 1, estimatedWaitTime: "Agora é sua vez!" }
        }

        return {
          ...prev,
          position: newPosition,
          estimatedWaitTime: newPosition > 1000 ? "15-20 min" : newPosition > 500 ? "8-12 min" : "2-5 min"
        }
      })
    }, Math.random() * 3000 + 2000) // Entre 2-5 segundos

    return () => clearInterval(interval)
  }, [queueInfo, eventId, navigate])

  useEffect(() => {
    if (eventId) {
      navigate(`/events/${eventId}/tickets`)
    }
  }, [eventId, navigate])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Entrando na fila virtual...</p>
        </div>
      </div>
    )
  }

  if (!queueInfo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <p className="text-foreground">Erro ao carregar informações da fila</p>
          <Button onClick={() => navigate('/events')}>Voltar aos Eventos</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header com informações do evento */}
        <div className="mb-8 sm:mb-12 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Shield className="h-4 w-4 text-primary" />
            <span>Fila Virtual Segura</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-foreground">
            {queueInfo.eventName}
          </h1>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{queueInfo.eventDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>{queueInfo.eventLocation}</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Card principal da fila */}
          <div className="space-y-8">
            <Card className="w-full shadow-lg border-primary/20">
              <CardHeader className="text-center space-y-4 pb-6">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Você está na fila virtual</h2>
                  <p className="text-sm text-muted-foreground mt-1">Mantenha esta página aberta para garantir seu lugar</p>
                </div>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Posição na fila */}
                <div className="text-center space-y-2">
                  <div className="text-5xl sm:text-6xl font-bold text-primary">
                    #{queueInfo.position.toLocaleString('pt-BR')}
                  </div>
                  <p className="text-muted-foreground">Sua posição na fila</p>
                  {queueInfo.position <= 1 && (
                    <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 mt-4">
                      <div className="flex items-center justify-center gap-2 text-primary font-semibold">
                        <Star className="h-5 w-5" />
                        <span>É sua vez! Redirecionando...</span>
                      </div>
                    </div>
                  )}
                </div>
                {/* Informações da fila */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-1">
                      <Timer className="h-4 w-4" />
                      <span>Tempo estimado</span>
                    </div>
                    <div className="text-lg font-semibold text-foreground">{queueInfo.estimatedWaitTime}</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-1">
                      <Users className="h-4 w-4" />
                      <span>Total na fila</span>
                    </div>
                    <div className="text-lg font-semibold text-foreground">{queueInfo.totalInQueue.toLocaleString('pt-BR')}</div>
                  </div>
                </div>
                {/* Barra de progresso visual */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Progresso</span>
                    <span>{Math.min(100, Math.floor((queueInfo.totalInQueue - queueInfo.position) / queueInfo.totalInQueue * 100))}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary rounded-full h-2 transition-all duration-1000 ease-out" style={{ width: `${Math.min(100, Math.floor((queueInfo.totalInQueue - queueInfo.position) / queueInfo.totalInQueue * 100))}%` }} />
                  </div>
                </div>
                {/* Relógio atual */}
                <div className="text-center pt-4 border-t border-border">
                  <div className="text-sm text-muted-foreground mb-1">Horário atual</div>
                  <div className="text-lg font-mono text-foreground">{currentTime.toLocaleTimeString('pt-BR')}</div>
                </div>
              </CardContent>
            </Card>
            {/* Botão para sair da fila */}
            <div className="text-center">
              <Button variant="outline" onClick={() => navigate('/events')} className="text-muted-foreground hover:text-foreground">Sair da fila</Button>
            </div>
          </div>

          {/* Dicas e informações importantes */}
          <div className="mt-0 lg:mt-8">
            <Card className="bg-card/50 border-border/50">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Dicas importantes
                </h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Mantenha esta página aberta para não perder sua posição</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Não atualize a página ou feche o navegador</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Tenha seus dados de pagamento prontos para agilizar a compra</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>Você terá tempo limitado para finalizar a compra quando chegar sua vez</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
