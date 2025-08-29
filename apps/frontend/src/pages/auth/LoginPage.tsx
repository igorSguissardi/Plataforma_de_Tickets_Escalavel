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
  const [emailFocused, setEmailFocused] = useState(false)
  const [passwordFocused, setPasswordFocused] = useState(false)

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
    <section className="relative min-h-screen w-full max-w-full overflow-hidden bg-background">
      {/* Mobile */}
      <div className="lg:hidden flex min-h-screen py-8 px-4 w-full max-w-full overflow-x-hidden">
        <div className="w-full flex items-center justify-center">
          <div className="w-full max-w-sm animate-fade-in">
            <Card className="w-full shadow-lg border border-border/50 bg-card hover:shadow-xl transition-all duration-300">
              <form onSubmit={onSubmit} className="space-y-2">
                <CardHeader className="space-y-2 text-center pb-4">
                  <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">Entrar</CardTitle>
                  <p className="text-sm text-muted-foreground">Use seu e-mail e senha para continuar</p>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">E-mail</Label>
                    <div className="relative">
                      <Mail className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${emailFocused || email ? 'text-primary' : 'text-muted-foreground'}`} />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setEmailFocused(true)}
                        onBlur={() => setEmailFocused(false)}
                        required
                        className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium">Senha</Label>
                    <div className="relative">
                      <Lock className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${passwordFocused || password ? 'text-primary' : 'text-muted-foreground'}`} />
                      <Input
                        id="password"
                        type={show ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setPasswordFocused(true)}
                        onBlur={() => setPasswordFocused(false)}
                        required
                        className="pl-10 pr-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary hover:scale-110 transition-all duration-200"
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {error && (
                    <div className="animate-slide-up bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                      <p className="text-sm text-destructive text-center">{error}</p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading || !email || !password}
                    className="w-full h-12 text-base bg-primary hover:bg-primary/90 hover:scale-105 disabled:hover:scale-100 text-primary-foreground font-medium rounded-md gap-2 transition-all duration-200 disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Entrando...
                      </div>
                    ) : (
                      <>
                        <LogIn className="h-5 w-5" />
                        Entrar
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Não tem conta?{" "}
                  <Link to="/auth/register" className="text-primary hover:underline hover:text-primary/80 font-medium transition-colors duration-200">
                    Criar conta
                  </Link>
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:min-h-screen w-full max-w-full overflow-x-hidden">
        {/* Coluna esquerda - painel informativo */}
        <div className="relative flex items-center justify-center p-8 bg-gradient-to-br from-primary/95 via-primary to-primary/90 overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full -translate-x-48 -translate-y-48"></div>
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-white rounded-full translate-x-40 translate-y-40"></div>
            <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-white rounded-full -translate-y-1/2"></div>
          </div>
          
          {/* Content */}
          <div className="relative z-10 w-full max-w-md text-center space-y-8 animate-fade-in">
            {/* Logo/Icon */}
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-lg">
              <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            
            {/* Heading */}
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-5xl font-bold text-white tracking-tight">
                Bem-vindo de volta
              </h1>
              <p className="text-lg text-white/90 leading-relaxed">
                Entre na sua conta e tenha acesso a todos os melhores eventos
              </p>
            </div>
            
            {/* Features */}
            <div className="space-y-6 text-left">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">Segurança Total</h3>
                  <p className="text-white/80 text-sm">Proteção contra fraudes e sistema de fila virtual</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">Acesso Rápido</h3>
                  <p className="text-white/80 text-sm">Compre ingressos em segundos e reserve seu lugar</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">Gestão Completa</h3>
                  <p className="text-white/80 text-sm">Todos seus ingressos organizados em um só lugar</p>
                </div>
              </div>
            </div>
            
            {/* Bottom decoration */}
            <div className="pt-8">
              <div className="flex justify-center space-x-2">
                <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-white/40 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna direita - formulário */}
        <div className="flex items-center justify-center p-10 bg-background">
          <div className="w-full max-w-lg animate-fade-in" style={{ animationDelay: '200ms' }}>
            <Card className="w-full shadow-lg border border-border/50 bg-card hover:shadow-xl transition-all duration-300">
              <form onSubmit={onSubmit} className="space-y-2">
                <CardHeader className="space-y-2 pb-4">
                  <CardTitle className="text-3xl font-semibold tracking-tight text-foreground">Entrar</CardTitle>
                  <p className="text-sm text-muted-foreground">Use seu e-mail e senha para continuar</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email-desktop" className="text-sm font-medium">E-mail</Label>
                    <div className="relative">
                      <Mail className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${emailFocused || email ? 'text-primary' : 'text-muted-foreground'}`} />
                      <Input
                        id="email-desktop"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setEmailFocused(true)}
                        onBlur={() => setEmailFocused(false)}
                        required
                        className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password-desktop" className="text-sm font-medium">Senha</Label>
                    <div className="relative">
                      <Lock className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${passwordFocused || password ? 'text-primary' : 'text-muted-foreground'}`} />
                      <Input
                        id="password-desktop"
                        type={show ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setPasswordFocused(true)}
                        onBlur={() => setPasswordFocused(false)}
                        required
                        className="pl-10 pr-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary hover:scale-110 transition-all duration-200"
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {error && (
                    <div className="animate-slide-up bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                      <p className="text-sm text-destructive text-center">{error}</p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading || !email || !password}
                    className="w-full h-12 text-base bg-primary hover:bg-primary/90 hover:scale-105 disabled:hover:scale-100 text-primary-foreground font-medium rounded-md gap-2 transition-all duration-200 disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Entrando...
                      </div>
                    ) : (
                      <>
                        <LogIn className="h-5 w-5" />
                        Entrar
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-10 pb-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Não tem conta?{" "}
                  <Link to="/auth/register" className="text-primary hover:underline hover:text-primary/80 font-medium transition-colors duration-200">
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
