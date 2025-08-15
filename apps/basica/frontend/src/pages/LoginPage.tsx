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
import { toast } from "sonner"

export function Login() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = searchParams.get("next") || "/create-event"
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
      toast.success("Login realizado", { description: "Sessão iniciada com sucesso" })
      navigate(next)
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        'Credenciais inválidas ou erro no servidor.'
      setError(errorMessage)
      toast.error("Falha no login", { description: errorMessage })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* Mobile */}
      <div className="lg:hidden flex min-h-screen py-8 px-4">
        <div className="w-full flex items-center justify-center">
          <div className="w-full max-w-sm">
            <Card className="w-full shadow-md border border-border/50 bg-card">
              <form onSubmit={onSubmit} className="space-y-2">
                <CardHeader className="space-y-2 text-center pb-4">
                  <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">Entrar</CardTitle>
                  <p className="text-sm text-muted-foreground">Use seu e-mail e senha para continuar</p>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="pl-10 h-12 text-base"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="password"
                        type={show ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pl-10 pr-10 h-12 text-base"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {error && <p className="text-sm text-destructive text-center">{error}</p>}
                </CardContent>
                <CardFooter className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 text-base bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-md gap-2"
                  >
                    <LogIn className="h-5 w-5" />
                    {loading ? "Entrando..." : "Entrar"}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Não tem conta?{" "}
                  <Link to="/auth/register" className="text-primary hover:underline font-medium">
                    Criar conta
                  </Link>
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:min-h-screen">
        {/* Coluna esquerda - painel informativo */}
        <div className="flex items-center justify-center p-10 bg-muted/50">
          <div className="w-full max-w-lg">
            <div
              className="relative overflow-hidden rounded-xl h-[540px] w-full bg-cover bg-center border border-border/50 shadow-sm"
              style={{ backgroundImage: "url('/concert-stage.png')" }}
            >
              {/* Overlay sólido sem gradiente */}
              <div className="absolute inset-0 bg-primary/60" />
              <div className="absolute bottom-0 left-0 right-0 p-10 text-primary-foreground space-y-6">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight mb-2">Acesse sua conta</h2>
                  <p className="text-sm text-primary-foreground/90">Entre para comprar e gerenciar seus ingressos.</p>
                </div>
                <ul className="space-y-4 text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-white/90 rounded-full" />
                    <span className="opacity-90">Segurança e fila virtual para alta demanda</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-white/90 rounded-full" />
                    <span className="opacity-90">Reservas temporárias durante o checkout</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-white/90 rounded-full" />
                    <span className="opacity-90">Ingressos e pedidos em um só lugar</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna direita - formulário */}
        <div className="flex items-center justify-center p-10 bg-background">
          <div className="w-full max-w-lg">
            <Card className="w-full shadow-sm border border-border/50 bg-card">
              <form onSubmit={onSubmit} className="space-y-2">
                <CardHeader className="space-y-2 pb-4">
                  <CardTitle className="text-3xl font-semibold tracking-tight text-foreground">Entrar</CardTitle>
                  <p className="text-sm text-muted-foreground">Use seu e-mail e senha para continuar</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email-desktop" className="text-sm font-medium">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="email-desktop"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="pl-10 h-12 text-base"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password-desktop" className="text-sm font-medium">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="password-desktop"
                        type={show ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pl-10 pr-10 h-12 text-base"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {error && <p className="text-sm text-destructive text-center">{error}</p>}
                </CardContent>
                <CardFooter className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 text-base bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-md gap-2"
                  >
                    <LogIn className="h-5 w-5" />
                    {loading ? "Entrando..." : "Entrar"}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-10 pb-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Não tem conta?{" "}
                  <Link to="/auth/register" className="text-primary hover:underline font-medium">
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
