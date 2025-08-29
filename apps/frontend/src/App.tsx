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
import { SiteHeader } from './components/shared/SiteHeader'
import { SiteFooter } from './components/shared/SiteFooter';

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
       <BrowserRouter>
       <Routes>
          {/* Rotas de autenticação sem o header */}
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/register" element={<Register />} />
          <Route path="/cadastro" element={<Navigate to="/auth/register" />} />
          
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
              <div className="container mx-auto py-10">
                <h1 className="text-3xl font-bold mb-6">Meu Carrinho</h1>
                <p className="text-muted-foreground">Seu carrinho está vazio.</p>
              </div>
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
          <Route path="*" element={<Navigate to="/auth/login" />} />
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </div>
  )
}

export default App
