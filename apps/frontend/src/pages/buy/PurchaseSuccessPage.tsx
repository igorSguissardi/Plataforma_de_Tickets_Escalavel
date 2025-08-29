import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle, Ticket, Eye, ArrowRight, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface PurchaseData {
  tickets: Array<{
    id: string
    type: string
    sector: string
    price: number
    eventName: string
    eventDate: string
    eventLocation: string
  }>
  total: number
}

export function PurchaseSuccessPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [purchaseData, setPurchaseData] = useState<PurchaseData | null>(null)
  
  useEffect(() => {
    // Em uma implementação real, você pegaria os dados da compra via API ou estado global
    // Por enquanto, vamos simular dados baseados nos parâmetros da URL
    const ticketsCount = parseInt(searchParams.get('tickets') || '1')
    const totalValue = parseFloat(searchParams.get('total') || '50.00')
    const eventName = searchParams.get('event') || 'Evento Incrível'
    
    const mockData: PurchaseData = {
      tickets: Array.from({ length: ticketsCount }, (_, i) => ({
        id: `ticket-${Date.now()}-${i}`,
        type: 'Pista',
        sector: 'A',
        price: totalValue / ticketsCount,
        eventName,
        eventDate: new Date().toISOString(),
        eventLocation: 'Local do Evento'
      })),
      total: totalValue
    }
    
    setPurchaseData(mockData)
  }, [searchParams])

  if (!purchaseData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Processando sua compra...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12 max-w-4xl mx-auto">
        {/* Header de sucesso */}
        <div className="text-center mb-10">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Compra Realizada!
          </h1>
          <p className="text-muted-foreground">
            Seus ingressos foram processados com sucesso
          </p>
        </div>

        {/* Resumo da compra */}
        <Card className="mb-8 border border-primary/20 shadow-lg bg-card">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl text-foreground flex items-center justify-center gap-2">
              <Ticket className="w-5 h-5" />
              Resumo da Compra
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Estatísticas da compra - simplificado */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-primary">{purchaseData.tickets.length}</div>
                <div className="text-sm text-muted-foreground">
                  {purchaseData.tickets.length === 1 ? 'Ingresso' : 'Ingressos'}
                </div>
              </div>
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-primary">R$ {purchaseData.total.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">Valor Total</div>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Ações principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Button 
            onClick={() => navigate('/my-tickets')}
            className="h-12 text-base font-semibold bg-primary hover:bg-primary/90"
            size="lg"
          >
            <Eye className="w-5 h-5 mr-2" />
            Ver Meus Ingressos
          </Button>
          
          <Button 
            onClick={() => navigate('/events')}
            variant="outline"
            className="h-12 text-base font-semibold border-primary/20"
            size="lg"
          >
            <ArrowRight className="w-5 h-5 mr-2" />
            Explorar Mais Eventos
          </Button>
        </div>

        {/* Ação secundária */}
        <div className="text-center">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate('/home')}
          >
            <Home className="w-4 h-4 mr-2" />
            Voltar ao Início
          </Button>
        </div>

      </div>
    </div>
  )
}
