import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

// Mock de ingressos comprados
const myTickets = [
  {
    id: 'abc123',
    eventName: 'Taylor Swift | The Eras Tour',
    ticketName: 'Pista Premium',
    qrCodeUrl: '/qrcode/abc123'
  },
  {
    id: 'def456',
    eventName: 'Show de Rock Nacional',
    ticketName: 'Cadeira Superior',
    qrCodeUrl: '/qrcode/def456'
  }
]

export function MyTicketsPage() {
  return (
    <div className="min-h-screen bg-background w-full px-0 sm:px-4 lg:px-12 py-6 sm:py-10">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">Meus Ingressos</h1>
        {myTickets.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Você ainda não comprou nenhum ingresso.
            </CardContent>
          </Card>
        ) : (
          myTickets.map(ticket => (
            <Card key={ticket.id} className="border-border">
              <CardHeader>
                <CardTitle>{ticket.ticketName}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-medium text-foreground">{ticket.eventName}</div>
                </div>
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <Link to={ticket.qrCodeUrl}>Ver QR Code</Link>
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
