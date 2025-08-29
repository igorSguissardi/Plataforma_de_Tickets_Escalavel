import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ShoppingCart } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { buyTicket } from '@/api/tickets';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';

export function CartPage() {
  const navigate = useNavigate();
  const { items, removeItem, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [isBuying, setIsBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);

  async function handleBuyAll() {
    setBuyError(null);
    if (!isAuthenticated || !user) {
      navigate('/auth/login');
      return;
    }
    setIsBuying(true);
    try {
      for (const item of items) {
        await buyTicket(item.ticket_type_id, user.id);
      }
      clearCart();
      // Exibe mensagem de sucesso antes de redirecionar
      alert('Compra realizada com sucesso!');
      navigate('/my-tickets');
    } catch (err: any) {
      setBuyError('Erro ao finalizar compra. Tente novamente.');
    }
    setIsBuying(false);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Breadcrumbs */}
        <nav className="flex mb-4 sm:mb-6 text-xs sm:text-sm text-muted-foreground overflow-x-auto pb-1">
          <ol className="flex items-center space-x-2">
            <li>
              <Link to="/events" className="hover:text-foreground transition-colors whitespace-nowrap">
                Eventos
              </Link>
            </li>
            <li className="flex items-center space-x-2">
              <span>/</span>
              <span className="text-foreground whitespace-nowrap">Carrinho</span>
            </li>
          </ol>
        </nav>

        {/* Header */}
        <div className="mb-6 sm:mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 sm:space-y-3 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight flex items-center gap-2">
              <ShoppingCart className="h-7 w-7 text-primary" /> Meu <span className="text-primary">Carrinho</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Revise seus ingressos antes de finalizar a compra.
            </p>
          </div>
        </div>

        {/* Conteúdo do carrinho */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Ingressos Selecionados</CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <div className="flex flex-col items-center py-10">
                <AlertCircle className="h-10 w-10 text-muted-foreground mb-2" />
                <p className="text-muted-foreground text-lg">Seu carrinho está vazio.</p>
                <Button variant="outline" className="mt-4" onClick={() => navigate('/events')}>Ver Eventos</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item, idx) => (
                  <Card key={item.ticket_type_id} className="border border-border">
                    <CardContent className="flex items-center justify-between py-4">
                      <div>
                        <div className="font-medium">{item.type} - Setor {item.sector}</div>
                        <div className="text-muted-foreground text-sm">R$ {item.price} x {item.quantity}</div>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => removeItem(item.ticket_type_id)}>Remover</Button>
                    </CardContent>
                  </Card>
                ))}
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={clearCart}>Limpar Carrinho</Button>
                  <Button onClick={handleBuyAll} disabled={isBuying || items.length === 0} className="bg-primary text-primary-foreground">
                    {isBuying ? 'Finalizando...' : 'Finalizar Compra'}
                  </Button>
                </div>
                {buyError && <div className="text-destructive text-sm mt-2">{buyError}</div>}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
