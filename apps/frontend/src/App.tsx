import { Route, Routes, Navigate, BrowserRouter } from 'react-router-dom';
import { HomePage } from './pages/home/HomePage';
import { AuthProvider } from './contexts/AuthContext'
import { Login } from './pages/auth/LoginPage'
import { Register } from './pages/auth/RegisterPage'
import { CreateEventPage } from './pages/event/CreateEventPage'
import { EventsPage } from './pages/event/EventsPage'
import { EventDetailsPage } from './pages/event/EventDetailsPage'
import { QueuePage } from './pages/buy/QueuePage'
import { TicketsPage } from './pages/buy/TicketsPage'
import { MyTicketsPage } from './pages/buy/MyTicketsPage'
import { PurchaseSuccessPage } from './pages/buy/PurchaseSuccessPage'
import { SiteHeader } from './components/shared/SiteHeader'
import { SiteFooter } from './components/shared/SiteFooter';
import { CartPage } from './pages/cart/CartPage';
import { CartProvider } from './contexts/CartContext'

// Layout com Navbar para páginas que não são de autenticação
const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <SiteHeader />
      <main className="w-full max-w-full overflow-x-hidden">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}

function App() {
  return (
    <div className="w-full max-w-full overflow-x-hidden min-h-screen">
      <AuthProvider>
       <CartProvider>
       <BrowserRouter>
       <Routes>
          {/* Rotas de autenticação sem o header */}
          <Route path="/auth/login" element={
            <MainLayout>
              <Login />
            </MainLayout>
            } />
          <Route path="/auth/register" element={
            <MainLayout>
              <Register />
            </MainLayout>
          } />
          
          
          {/* Rotas principais com o header */}
          <Route path="/home" element={
            <MainLayout>
              <HomePage />
            </MainLayout>
          } />
          <Route path="/" element={
            <MainLayout>
              <HomePage />
            </MainLayout>
          } />
          <Route path="/cart" element={
            <MainLayout>
              <CartPage />
            </MainLayout>
          } />
          <Route path="/create-event" element={
            <MainLayout>
              <CreateEventPage />
            </MainLayout>
          } />
          <Route path="/events" element={
            <MainLayout>
              <EventsPage />
            </MainLayout>
          } />
          <Route path="/events/:eventId" element={
            <MainLayout>
              <EventDetailsPage />
            </MainLayout>
          } />
          <Route path="/events/:eventId/queue" element={<QueuePage />} />
          <Route path="/buy/queue" element={<QueuePage />} />
          <Route path="/events/:eventId/tickets" element={
            <MainLayout>
              <TicketsPage />
            </MainLayout>
          } />
          <Route path="/my-tickets" element={
            <MainLayout>
              <MyTicketsPage />
            </MainLayout>
          } />
          <Route path="/purchase-success" element={
            <MainLayout>
              <PurchaseSuccessPage />
            </MainLayout>
          } />
          <Route path="*" element={<Navigate to="/auth/login" />} />
        </Routes>
      </BrowserRouter>
       </CartProvider>
      </AuthProvider>
    </div>
  )
}

export default App
