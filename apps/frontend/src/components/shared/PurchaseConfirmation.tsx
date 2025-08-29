import { useState } from 'react'
import { CheckCircle, Download, Eye, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Link } from 'react-router-dom'

interface PurchaseConfirmationProps {
  isOpen: boolean
  onClose: () => void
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

export function PurchaseConfirmation({ isOpen, onClose, tickets, total }: PurchaseConfirmationProps) {
  const [showTickets, setShowTickets] = useState(false)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-background border-border shadow-2xl animate-in fade-in-0 zoom-in-95 duration-300">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-xl text-green-600">Compra Realizada!</CardTitle>
          <p className="text-sm text-muted-foreground">
            Seus ingressos foram processados com sucesso
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Resumo da compra */}
          <div className="bg-muted/30 rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total de ingressos</span>
              <Badge variant="secondary">{tickets.length}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Valor total</span>
              <span className="text-lg font-bold text-green-600">R$ {total.toFixed(2)}</span>
            </div>
          </div>

          {/* Lista de ingressos */}
          <div className="space-y-2">
            {tickets.slice(0, showTickets ? tickets.length : 2).map((ticket, index) => (
              <div key={ticket.id} className="flex justify-between items-center py-2 px-3 bg-muted/20 rounded-md">
                <div>
                  <p className="text-sm font-medium">{ticket.type}</p>
                  <p className="text-xs text-muted-foreground">Setor {ticket.sector}</p>
                </div>
                <span className="text-sm font-medium">R$ {ticket.price.toFixed(2)}</span>
              </div>
            ))}
            
            {tickets.length > 2 && !showTickets && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowTickets(true)}
                className="w-full text-primary"
              >
                Ver mais {tickets.length - 2} ingressos
              </Button>
            )}
          </div>

          {/* Ações */}
          <div className="space-y-3">
            <Button asChild className="w-full bg-primary hover:bg-primary/90">
              <Link to="/my-tickets" onClick={onClose}>
                <Eye className="w-4 h-4 mr-2" />
                Ver Meus Ingressos
              </Link>
            </Button>
            
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1">
                <Download className="w-4 h-4 mr-1" />
                Baixar PDF
              </Button>
              <Button variant="outline" size="sm" onClick={onClose} className="flex-1">
                Fechar
              </Button>
            </div>
          </div>

          {/* Dica */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-800">
              <strong>Dica:</strong> Seus ingressos digitais estão disponíveis na seção "Meus Ingressos" e podem ser apresentados diretamente do seu celular.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
