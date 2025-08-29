import { Link, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'
import { fetchTicketsByUser } from '@/api/tickets'
import { useAuth } from '@/contexts/AuthContext'

export function MyTicketsPage() {
  const [myTickets, setMyTickets] = useState<any[]>([])
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/auth/login')
      return
    }
    async function loadMyTickets() {
      try {
        if (!user) {
          setMyTickets([])
          return
        }
        const tickets = await fetchTicketsByUser(user.id)
        setMyTickets(tickets)
      } catch (error) {
        setMyTickets([])
      }
    }
    loadMyTickets()
  }, [isAuthenticated, user, navigate])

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
            <Card key={ticket.ticket_id} className="border-border">
              <CardHeader>
                <CardTitle>{ticket.ticket_type.type} - Setor {ticket.ticket_type.sector}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-medium text-foreground">Preço: R$ {ticket.ticket_type.price}</div>
                  <div className="text-muted-foreground text-sm">Status: {ticket.ticket_type.status}</div>
                  <div className="text-muted-foreground text-sm">ID: {ticket.ticket_id}</div>
                </div>
                {/* Se houver QR code, exiba aqui. Exemplo: <Link to={ticket.qrCodeUrl}>Ver QR Code</Link> */}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
