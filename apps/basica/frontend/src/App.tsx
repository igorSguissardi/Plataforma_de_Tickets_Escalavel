import { Route, Routes, Navigate, BrowserRouter } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { AuthProvider } from './contexts/AuthContext'
import { Login } from './pages/LoginPage'
import { Register } from './pages/RegisterPage'
import { CreateEventPage } from './pages/CreateEventPage'
import { EventsPage } from './pages/EventsPage'
// import { SiteHeader } from './components/shared/SiteHeader'

// Layout com Navbar para páginas que não são de autenticação
const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      {/* <SiteHeader /> */}
      <main>
        {children}
      </main>
    </>
  )
}

function App() {
  return (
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
            <Login />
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
        <Route path="*" element={<Navigate to="/auth/login" />} />
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  )
}

export default App
