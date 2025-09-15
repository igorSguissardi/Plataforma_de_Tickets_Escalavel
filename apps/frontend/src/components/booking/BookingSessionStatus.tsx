import { useBooking } from '@/contexts/BookingContext'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Clock, CheckCircle, AlertCircle } from 'lucide-react'

export function BookingSessionStatus() {
  const { currentSession } = useBooking()

  if (!currentSession) {
    return null
  }

  const expiresAt = new Date(currentSession.Expires_At)
  const now = new Date()
  const timeLeft = Math.max(0, expiresAt.getTime() - now.getTime())
  const minutesLeft = Math.floor(timeLeft / (1000 * 60))
  
  const isExpired = timeLeft <= 0
  const isExpiringSoon = minutesLeft <= 5 && minutesLeft > 0

  return (
    <Card className={`mb-6 ${isExpired ? 'border-destructive' : isExpiringSoon ? 'border-orange-400' : 'border-primary'}`}>
      <CardContent className="pt-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className={`mt-1 ${isExpired ? 'text-destructive' : isExpiringSoon ? 'text-orange-500' : 'text-primary'}`}>
              {isExpired ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <Clock className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-semibold flex items-center gap-2">
                Sessão de Compra Ativa
                <Badge variant={isExpired ? 'destructive' : isExpiringSoon ? 'outline' : 'default'}>
                  {isExpired ? 'Expirada' : isExpiringSoon ? 'Expirando' : 'Ativa'}
                </Badge>
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                ID: {currentSession.Id.substring(0, 12)}...
              </p>
              {!isExpired && (
                <p className="text-sm text-muted-foreground">
                  ⏱️ {minutesLeft > 0 ? `${minutesLeft} minutos restantes` : 'Menos de 1 minuto'}
                </p>
              )}
            </div>
          </div>
          
          {!isExpired && (
            <div className="text-right">
              <CheckCircle className="w-5 h-5 text-green-500 mb-1" />
              <p className="text-xs text-green-600 font-medium">
                Reserva Segura
              </p>
            </div>
          )}
        </div>
        
        {isExpired && (
          <div className="mt-3 p-2 bg-destructive/10 rounded border border-destructive/20">
            <p className="text-sm text-destructive">
              ⚠️ Sua sessão expirou. Os ingressos podem não estar mais reservados.
            </p>
          </div>
        )}
        
        {isExpiringSoon && (
          <div className="mt-3 p-2 bg-orange-50 rounded border border-orange-200">
            <p className="text-sm text-orange-700">
              ⏰ Finalize sua compra rapidamente para garantir seus ingressos!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
