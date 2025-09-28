import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Clock, Users, Shield, Star, Timer, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'
import { api } from '@/lib/axios'

type QueueState = 'waiting' | 'admitted' | 'expired' | 'closed'
interface QueueStatus { position?: number; size?: number; etaSeconds?: number }

const API_BASE = import.meta.env.VITE_API_GATEWAY_BASE_URL || ''
const WS_BASE = (import.meta.env.VITE_WS_GATEWAY_URL || API_BASE).replace(/^http/, 'ws')
const USE_MOCK = import.meta.env.VITE_QUEUE_MOCK === 'true'

const queueClient = {
  async join(payload: { eventId: string; userId: string }) {
    if (USE_MOCK) return { message: 'Você entrou na fila com sucesso.', position: 15321, size: 52847, etaSeconds: 12 * 60 }
    const { data } = await api.post(`${API_BASE}/queue/join`, payload)
    return data
  },
  async status(q: { eventId: string; userId: string }) {
    if (USE_MOCK) {
      return {
        position: Math.max(1, 15321 - Math.floor(Math.random() * 200)),
        size: 52847,
        etaSeconds: Math.max(30, 12 * 60 - Math.floor(Math.random() * 60)),
      }
    }
    const { data } = await api.get(`${API_BASE}/queue/status`, { params: q })
    return data as QueueStatus
  },
  openSocket() {
    if (USE_MOCK) return null as unknown as WebSocket
    return new WebSocket(`${WS_BASE}/queue/ws`)
  },
  register(ws: WebSocket, userId: string) {
    ws?.send(JSON.stringify({ event: 'register', data: { userId } }))
  },
}

export function QueuePage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const eventId = searchParams.get('eventId')
  const navigate = useNavigate()

  const [isLoading, setIsLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [state, setState] = useState<QueueState>('waiting')
  const [status, setStatus] = useState<QueueStatus | null>(null)
  const wsRef = useRef<WebSocket | null>(null)

  const progressPct = useMemo(() => {
    if (!status?.position || !status?.size) return 0
    const pct = (status.size - status.position) / status.size
    return Math.max(0, Math.min(100, Math.floor(pct * 100)))
  }, [status])

  const etaLabel = useMemo(() => {
    const sec = status?.etaSeconds
    if (sec == null) return '—'
    const m = Math.floor(sec / 60)
    return `${m}–${m + 5} min`
  }, [status])

  // Join queue + connect WS
  useEffect(() => {
    let mounted = true
    ;(async () => {
      if (!eventId) return
      try {
        const joinRes = await queueClient.join({ eventId, userId: user?.id || 'anon' })
        if (!mounted) return
        const pos = Number(joinRes.position ?? 0)
        const size = Number(joinRes.size ?? Math.max(5000, pos + 1000))
        const eta = Number(joinRes.etaSeconds ?? 12 * 60)
        setStatus({ position: pos, size, etaSeconds: eta })
        setState('waiting')
        setIsLoading(false)
      } catch (e) {
        console.error('queue/join failed', e)
        setIsLoading(false)
      }

      if (!USE_MOCK) {
        try {
          wsRef.current = queueClient.openSocket()
          wsRef.current.onopen = () => queueClient.register(wsRef.current!, user?.id || 'anon')
          wsRef.current.onmessage = (evt) => {
            try {
              const msg = JSON.parse(evt.data)
              if (msg.event === 'registered') return
              if (msg.event === 'queueUpdate') {
                const d = msg.data as QueueStatus
                setStatus((s) => ({ ...s, ...d }))
              }
              if (msg.event === 'accessGranted') {
                const token: string | undefined = msg.data?.token
                if (token) {
                  sessionStorage.setItem('queue_token_tmp', token) // dev-only bridge
                  setState('admitted')
                  navigate(`/events/${eventId}/tickets`)
                }
              }
              if (msg.event === 'expired') setState('expired')
              if (msg.event === 'closed') setState('closed')
            } catch (err) {
              console.warn('WS parse error', err)
            }
          }
          wsRef.current.onclose = () => (wsRef.current = null)
        } catch (err) {
          console.warn('WS connection error', err)
        }
      } else {
        const t = setTimeout(() => {
          sessionStorage.setItem('queue_token_tmp', `PTK_${Math.random().toString(36).slice(2, 10)}`)
          setState('admitted')
          navigate(`/events/${eventId}/tickets`)
        }, 4000)
        return () => clearTimeout(t)
      }
    })()
    return () => { mounted = false; try { wsRef.current?.close() } catch {} }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId])

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Optional fallback polling (useful if WS blocked)
  useEffect(() => {
    if (USE_MOCK || !eventId) return
    const id = setInterval(async () => {
      try {
        const st = await queueClient.status({ eventId, userId: user?.id || 'anon' })
        setStatus((s) => ({ ...s, ...st }))
      } catch {}
    }, 8000)
    return () => clearInterval(id)
  }, [eventId, user?.id])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Entrando na fila virtual...</p>
        </div>
      </div>
    )
  }

  if (!status) {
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

  const position = status.position ?? 0
  const total = status.size ?? Math.max(1, position + 1000)

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8 sm:mb-12 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Shield className="h-4 w-4 text-primary" />
            <span>Fila Virtual Segura</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-foreground">Sala de Espera Virtual</h1>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{new Date().toLocaleDateString('pt-BR')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Seu lugar está garantido enquanto esta página estiver aberta</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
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
                <div className="text-center space-y-2">
                  <div className="text-5xl sm:text-6xl font-bold text-primary">
                    #{position.toLocaleString('pt-BR')}
                  </div>
                  <p className="text-muted-foreground">Sua posição na fila</p>
                  {state === 'admitted' && (
                    <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 mt-4">
                      <div className="flex items-center justify-center gap-2 text-primary font-semibold">
                        <Star className="h-5 w-5" />
                        <span>É sua vez! Redirecionando...</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-1">
                      <Timer className="h-4 w-4" />
                      <span>Tempo estimado</span>
                    </div>
                    <div className="text-lg font-semibold text-foreground">{etaLabel}</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-1">
                      <Users className="h-4 w-4" />
                      <span>Total na fila</span>
                    </div>
                    <div className="text-lg font-semibold text-foreground">{total.toLocaleString('pt-BR')}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Progresso</span>
                    <span>{progressPct}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary rounded-full h-2 transition-all duration-1000 ease-out" style={{ width: `${progressPct}%` }} />
                  </div>
                </div>

                <div className="text-center pt-4 border-t border-border">
                  <div className="text-sm text-muted-foreground mb-1">Horário atual</div>
                  <div className="text-lg font-mono text-foreground">{currentTime.toLocaleTimeString('pt-BR')}</div>
                </div>
              </CardContent>
            </Card>

            <div className="text-center">
              <Button variant="outline" onClick={() => navigate('/events')} className="text-muted-foreground hover:text-foreground">
                Sair da fila
              </Button>
            </div>
          </div>

          <div className="mt-0 lg:mt-8">
            <Card className="bg-card/50 border-border/50">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Dicas importantes
                </h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-3"><div className="w-2 h-2 rounded-full bg-primary mt-2" /><span>Mantenha esta página aberta para não perder sua posição</span></li>
                  <li className="flex items-start gap-3"><div className="w-2 h-2 rounded-full bg-primary mt-2" /><span>Não atualize a página ou feche o navegador</span></li>
                  <li className="flex items-start gap-3"><div className="w-2 h-2 rounded-full bg-primary mt-2" /><span>Tenha seus dados de pagamento prontos para agilizar a compra</span></li>
                  <li className="flex items-start gap-3"><div className="w-2 h-2 rounded-full bg-primary mt-2" /><span>Você terá tempo limitado para finalizar a compra quando chegar sua vez</span></li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
