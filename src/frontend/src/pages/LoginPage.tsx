"use client"

import type React from "react"
import { useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Link } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail, Lock, Eye, EyeOff, LogIn } from "lucide-react"

export function Login() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = searchParams.get("next") || "/dashboard"
  const { login } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    
    try {
      await login({ email, password })
      navigate(next)
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        'Credenciais inválidas ou erro no servidor.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-background to-background/90 via-primary/5">
      {/* Layout Mobile - Formulário primeiro */}
      <div className="lg:hidden flex min-h-screen">
        <div className="w-full flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <Card className="w-full shadow-xl border-0 bg-card backdrop-blur-sm bg-opacity-90">
              <form onSubmit={onSubmit}>
                <CardHeader className="space-y-1 text-center pb-6">
                  <CardTitle className="text-2xl font-semibold text-gradient-luma">Entrar</CardTitle>
                  <p className="text-sm text-muted-foreground">Use seu e-mail e senha para continuar</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-foreground/90">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="pl-10 border-input focus:border-primary focus:ring-primary/30"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-foreground/90">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
                      <Input
                        id="password"
                        type={show ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pl-10 pr-10 border-input focus:border-primary focus:ring-primary/30"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-primary/70 hover:text-primary transition-colors"
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                </CardContent>
                <CardFooter className="pt-6">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black hover:bg-gray-800 text-white font-medium py-2.5 rounded-md flex items-center justify-center gap-2"
                  >
                    <LogIn className="h-4 w-4" />
                    {loading ? "Entrando..." : "Entrar"}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-gray-600">
                  Não tem conta?{" "}
                  <Link to="/auth/register" className="text-purple-600 hover:text-purple-800 underline font-medium">
                    Criar conta
                  </Link>
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Layout Desktop - Duas colunas */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:min-h-screen">
        {/* Coluna esquerda - Informações do sistema */}
        <div className="relative flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            <div 
              className="relative overflow-hidden rounded-2xl h-[520px] w-full bg-cover bg-center shadow-xl shadow-primary/20"
              style={{
              backgroundImage: "url('/concert-stage.png')"
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <h2 className="text-2xl font-bold tracking-tight drop-shadow-lg mb-2">Acesse sua conta</h2>
              <p className="text-sm text-slate-200 mb-6 drop-shadow">Entre para comprar e gerenciar seus ingressos.</p>

              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                <span className="opacity-95">Segurança e fila virtual para alta demanda</span>
                </li>
                <li className="flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                <span className="opacity-95">Reservas temporárias durante o checkout</span>
                </li>
                <li className="flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                <span className="opacity-95">Ingressos e pedidos em um só lugar</span>
                </li>
              </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna direita - Formulário de login */}
        <div className="flex items-center justify-center p-8 bg-card">
          <div className="w-full max-w-md">
            <Card className="w-full shadow-xl border-0 bg-card">
              <form onSubmit={onSubmit}>
                <CardHeader className="space-y-1 pb-6">
                  <CardTitle className="text-2xl font-semibold text-gradient-luma">Entrar</CardTitle>
                  <p className="text-sm text-muted-foreground">Use seu e-mail e senha para continuar</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email-desktop" className="text-sm font-medium text-foreground/90">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
                      <Input
                        id="email-desktop"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="pl-10 border-input focus:border-primary focus:ring-primary/30"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password-desktop" className="text-sm font-medium text-foreground/90">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
                      <Input
                        id="password-desktop"
                        type={show ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pl-10 pr-10 border-input focus:border-primary focus:ring-primary/30"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-primary/70 hover:text-primary transition-colors"
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                </CardContent>
                <CardFooter className="pt-6">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black hover:bg-gray-800 text-white font-medium py-2.5 rounded-md flex items-center justify-center gap-2"
                  >
                    <LogIn className="h-4 w-4" />
                    {loading ? "Entrando..." : "Entrar"}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-gray-600">
                  Não tem conta?{" "}
                  <Link to="/auth/register" className="text-purple-600 hover:text-purple-800 underline font-medium">
                    Criar conta
                  </Link>
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
