import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ShoppingCart, ArrowLeft, Trash2, Plus, Minus, CreditCard, Shield } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { buyTicket } from '@/api/tickets';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';

export function CartPage() {
  const navigate = useNavigate();
  const { items, removeItem, clearCart, addItem } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [isBuying, setIsBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);

  const updateQuantity = (item: any, change: number) => {
    const newQuantity = item.quantity + change;
    if (newQuantity <= 0) {
      removeItem(item.ticket_type_id);
    } else if (newQuantity <= 10) {
      removeItem(item.ticket_type_id);
      addItem({ ...item, quantity: newQuantity });
    }
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  async function handleBuyAll() {
    setBuyError(null);
    if (!isAuthenticated || !user) {
      navigate('/auth/login');
      return;
    }
    setIsBuying(true);
    try {
      for (const item of items) {
        for (let i = 0; i < item.quantity; i++) {
          await buyTicket(item.ticket_type_id, user.id);
        }
      }
      
      // Limpa o carrinho e redireciona para página de sucesso
      const totalTickets = getTotalItems();
      const totalPrice = getTotalPrice();
      clearCart();
      
      // Redireciona para página de sucesso com parâmetros
      navigate(`/purchase-success?tickets=${totalTickets}&total=${totalPrice.toFixed(2)}&event=Evento Incrível`);
    } catch (err: any) {
      setBuyError('Erro ao finalizar compra. Tente novamente.');
    }
    setIsBuying(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto">
        {/* Header com navegação */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/events')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Continuar comprando
          </Button>
        </div>

        {/* Título */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
            <ShoppingCart className="w-8 h-8 text-primary" />
            Meu Carrinho
          </h1>
          <p className="text-muted-foreground">
            {items.length === 0 ? 'Seu carrinho está vazio' : `${getTotalItems()} ${getTotalItems() === 1 ? 'ingresso selecionado' : 'ingressos selecionados'}`}
          </p>
        </div>

        {items.length === 0 ? (
          /* Carrinho vazio */
          <Card className="text-center py-16 border border-primary/20 shadow-lg bg-card">
            <CardContent>
              <div className="max-w-md mx-auto">
                <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShoppingCart className="w-12 h-12 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-semibold mb-3">Seu carrinho está vazio</h2>
                <p className="text-muted-foreground mb-6">
                  Que tal explorar nossos eventos incríveis e encontrar algo especial?
                </p>
                <Button onClick={() => navigate('/events')} className="bg-primary hover:bg-primary/90">
                  Explorar Eventos
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Carrinho com itens */
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Lista de itens */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="border border-primary/20 shadow-lg bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    🎫 Ingressos Selecionados
                    <span className="bg-secondary text-secondary-foreground text-xs font-medium px-2 py-1 rounded-full">
                      {getTotalItems()}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {items.map((item) => (
                    <div key={item.ticket_type_id} className="border border-primary/20 shadow-lg bg-card rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground">{item.type}</h4>
                          <p className="text-sm text-muted-foreground">Setor {item.sector}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">R$ {item.price.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">por ingresso</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-muted-foreground">Quantidade:</span>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item, -1)}
                              className="w-8 h-8 p-0 border-primary/20"
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item, 1)}
                              disabled={item.quantity >= 10}
                              className="w-8 h-8 p-0 border-primary/20"
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">R$ {(item.price * item.quantity).toFixed(2)}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.ticket_type_id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Resumo e checkout */}
            <div className="space-y-6">
              <Card className="sticky top-6 border-2 border-primary/20 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    💳 Resumo do Pedido
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Detalhes dos preços */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal ({getTotalItems()} {getTotalItems() === 1 ? 'ingresso' : 'ingressos'})</span>
                      <span>R$ {getTotalPrice().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Taxa de conveniência</span>
                      <span className="text-green-600">Grátis</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg pt-3 border-t border-primary/20">
                      <span>Total</span>
                      <span className="text-primary">R$ {getTotalPrice().toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Botões de ação */}
                  <div className="space-y-3">
                    <Button
                      onClick={handleBuyAll}
                      disabled={isBuying || items.length === 0}
                      className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                      size="lg"
                    >
                      {isBuying ? (
                        <>
                          <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Processando...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5 mr-2" />
                          Finalizar Compra
                        </>
                      )}
                    </Button>

                    <Button
                      variant="outline"
                      onClick={clearCart}
                      className="w-full"
                      disabled={isBuying}
                    >
                      Limpar Carrinho
                    </Button>
                  </div>

                  {/* Erro de compra */}
                  {buyError && (
                    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                      <p className="text-destructive text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {buyError}
                      </p>
                    </div>
                  )}

                  {/* Informações de segurança */}
                  <div className="bg-muted/30 rounded-lg p-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2 mb-1">
                      <Shield className="w-3 h-3 text-green-600" />
                      <span className="font-medium">Compra 100% segura</span>
                    </div>
                    <p>Pagamento protegido por criptografia SSL. Política de cancelamento flexível.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
