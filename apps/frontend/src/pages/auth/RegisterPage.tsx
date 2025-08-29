"use client"

import type React from "react"
import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail, Lock, Eye, EyeOff, User, Phone, Calendar, UserPlus } from "lucide-react"
import { toast } from "sonner"

export function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    first_name: "",
    last_name: "",
    phone: "",
    birth_date: "",
    cpf: ""
  })
  const [show, setShow] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [focusedFields, setFocusedFields] = useState<Record<string, boolean>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFocus = (fieldName: string) => {
    setFocusedFields(prev => ({ ...prev, [fieldName]: true }))
  }

  const handleBlur = (fieldName: string) => {
    setFocusedFields(prev => ({ ...prev, [fieldName]: false }))
  }

  const validatePassword = () => {
    if (formData.password !== formData.confirmPassword) {
      setError("As senhas não conferem")
      return false
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/
    if (!passwordRegex.test(formData.password)) {
      setError("A senha deve ter pelo menos 8 caracteres, uma letra maiúscula, uma minúscula e um número")
      return false
    }
    return true
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!validatePassword()) return
    setLoading(true)
    try {
      const { confirmPassword, ...userData } = formData
      await register(userData as any)
      toast.success("Conta criada com sucesso!", { description: "Você já pode fazer login com suas credenciais" })
      navigate("/auth/login")
    } catch (err: any) {
      const errorMessage = err?.response?.data?.detail || err?.response?.data?.error || 'Erro ao criar conta. Tente novamente mais tarde.'
      setError(errorMessage)
      toast.error("Erro ao criar conta", { description: errorMessage })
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
                  <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">Criar conta</CardTitle>
                  <p className="text-sm text-muted-foreground">Preencha seus dados para se cadastrar</p>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first_name" className="text-sm font-medium">Nome</Label>
                      <div className="relative">
                        <User className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.first_name || formData.first_name ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Input 
                          id="first_name" 
                          name="first_name" 
                          value={formData.first_name} 
                          onChange={handleChange}
                          onFocus={() => handleFocus('first_name')}
                          onBlur={() => handleBlur('first_name')}
                          required 
                          className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                          placeholder="Nome" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name" className="text-sm font-medium">Sobrenome</Label>
                      <Input 
                        id="last_name" 
                        name="last_name" 
                        value={formData.last_name} 
                        onChange={handleChange}
                        onFocus={() => handleFocus('last_name')}
                        onBlur={() => handleBlur('last_name')}
                        required 
                        className="h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                        placeholder="Sobrenome" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">E-mail</Label>
                    <div className="relative">
                      <Mail className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.email || formData.email ? 'text-primary' : 'text-muted-foreground'}`} />
                      <Input 
                        id="email" 
                        name="email" 
                        type="email" 
                        value={formData.email} 
                        onChange={handleChange}
                        onFocus={() => handleFocus('email')}
                        onBlur={() => handleBlur('email')}
                        required 
                        className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                        placeholder="voce@email.com" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium">Telefone</Label>
                      <div className="relative">
                        <Phone className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.phone || formData.phone ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Input 
                          id="phone" 
                          name="phone" 
                          value={formData.phone} 
                          onChange={handleChange}
                          onFocus={() => handleFocus('phone')}
                          onBlur={() => handleBlur('phone')}
                          className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                          placeholder="(11) 99999-9999" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="birth_date" className="text-sm font-medium">Data nasc.</Label>
                      <div className="relative">
                        <Calendar className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.birth_date || formData.birth_date ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Input 
                          id="birth_date" 
                          name="birth_date" 
                          type="date" 
                          value={formData.birth_date} 
                          onChange={handleChange}
                          onFocus={() => handleFocus('birth_date')}
                          onBlur={() => handleBlur('birth_date')}
                          className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cpf" className="text-sm font-medium">CPF</Label>
                    <Input 
                      id="cpf" 
                      name="cpf" 
                      value={formData.cpf} 
                      onChange={handleChange}
                      onFocus={() => handleFocus('cpf')}
                      onBlur={() => handleBlur('cpf')}
                      className="h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                      placeholder="000.000.000-00" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium">Senha</Label>
                    <div className="relative">
                      <Lock className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.password || formData.password ? 'text-primary' : 'text-muted-foreground'}`} />
                      <Input 
                        id="password" 
                        name="password" 
                        type={show ? "text" : "password"} 
                        value={formData.password} 
                        onChange={handleChange}
                        onFocus={() => handleFocus('password')}
                        onBlur={() => handleBlur('password')}
                        required 
                        className="pl-10 pr-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                        placeholder="••••••••" 
                      />
                      <button 
                        type="button" 
                        onClick={() => setShow(s => !s)} 
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-200" 
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirmar senha</Label>
                    <div className="relative">
                      <Lock className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.confirmPassword || formData.confirmPassword ? 'text-primary' : 'text-muted-foreground'}`} />
                      <Input 
                        id="confirmPassword" 
                        name="confirmPassword" 
                        type={showConfirm ? "text" : "password"} 
                        value={formData.confirmPassword} 
                        onChange={handleChange}
                        onFocus={() => handleFocus('confirmPassword')}
                        onBlur={() => handleBlur('confirmPassword')}
                        required 
                        className="pl-10 pr-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                        placeholder="••••••••" 
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowConfirm(s => !s)} 
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-200" 
                        aria-label={showConfirm ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <p>A senha deve conter pelo menos 8 caracteres, incluindo uma letra maiúscula, minúscula e um número.</p>
                  </div>
                  {error && (
                    <div className="animate-slide-up bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <svg className="h-4 w-4 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-sm text-destructive font-medium">{error}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading || !formData.email || !formData.password || !formData.confirmPassword || !formData.first_name || !formData.last_name}
                    className="w-full h-12 text-base bg-primary hover:bg-primary/90 hover:scale-105 disabled:hover:scale-100 text-primary-foreground font-medium rounded-md gap-2 transition-all duration-200 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Criando conta...
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-5 w-5" />
                        Criar conta
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Já tem uma conta?{" "}
                  <Link to="/auth/login" className="text-primary hover:underline hover:text-primary/80 font-medium transition-colors duration-200">
                    Entrar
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            
            {/* Heading */}
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-5xl font-bold text-white tracking-tight">
                Junte-se a nós
              </h1>
              <p className="text-lg text-white/90 leading-relaxed">
                Crie sua conta e tenha acesso aos melhores eventos da cidade
              </p>
            </div>
            
            {/* Features */}
            <div className="space-y-6 text-left">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">Ingressos Exclusivos</h3>
                  <p className="text-white/80 text-sm">Acesso prioritário aos melhores eventos</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">Compra Segura</h3>
                  <p className="text-white/80 text-sm">Proteção total contra fraudes e golpes</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.828 7l2.828 2.828M9 3l2.828 2.828M19.071 7.071l-2.828 2.828M12 6v6l4 2" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">Alertas Personalizados</h3>
                  <p className="text-white/80 text-sm">Notificações sobre eventos do seu interesse</p>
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
          <div className="w-full max-w-2xl animate-fade-in" style={{ animationDelay: '200ms' }}>
            <Card className="w-full shadow-lg border border-border/50 bg-card hover:shadow-xl transition-all duration-300">
              <form onSubmit={onSubmit} className="space-y-2">
                <CardHeader className="space-y-2 pb-4">
                  <CardTitle className="text-3xl font-semibold tracking-tight text-foreground">Criar conta</CardTitle>
                  <p className="text-sm text-muted-foreground">Preencha seus dados para se cadastrar</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="first_name-desktop" className="text-sm font-medium">Nome</Label>
                      <div className="relative">
                        <User className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.first_name || formData.first_name ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Input 
                          id="first_name-desktop" 
                          name="first_name" 
                          value={formData.first_name} 
                          onChange={handleChange}
                          onFocus={() => handleFocus('first_name')}
                          onBlur={() => handleBlur('first_name')}
                          required 
                          className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                          placeholder="Nome" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name-desktop" className="text-sm font-medium">Sobrenome</Label>
                      <Input 
                        id="last_name-desktop" 
                        name="last_name" 
                        value={formData.last_name} 
                        onChange={handleChange}
                        onFocus={() => handleFocus('last_name')}
                        onBlur={() => handleBlur('last_name')}
                        required 
                        className="h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                        placeholder="Sobrenome" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email-desktop" className="text-sm font-medium">E-mail</Label>
                    <div className="relative">
                      <Mail className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.email || formData.email ? 'text-primary' : 'text-muted-foreground'}`} />
                      <Input 
                        id="email-desktop" 
                        name="email" 
                        type="email" 
                        value={formData.email} 
                        onChange={handleChange}
                        onFocus={() => handleFocus('email')}
                        onBlur={() => handleBlur('email')}
                        required 
                        className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                        placeholder="voce@email.com" 
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="phone-desktop" className="text-sm font-medium">Telefone</Label>
                      <div className="relative">
                        <Phone className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.phone || formData.phone ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Input 
                          id="phone-desktop" 
                          name="phone" 
                          value={formData.phone} 
                          onChange={handleChange}
                          onFocus={() => handleFocus('phone')}
                          onBlur={() => handleBlur('phone')}
                          className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                          placeholder="(11) 99999-9999" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="birth_date-desktop" className="text-sm font-medium">Data de nascimento</Label>
                      <div className="relative">
                        <Calendar className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.birth_date || formData.birth_date ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Input 
                          id="birth_date-desktop" 
                          name="birth_date" 
                          type="date" 
                          value={formData.birth_date} 
                          onChange={handleChange}
                          onFocus={() => handleFocus('birth_date')}
                          onBlur={() => handleBlur('birth_date')}
                          className="pl-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cpf-desktop" className="text-sm font-medium">CPF</Label>
                    <Input 
                      id="cpf-desktop" 
                      name="cpf" 
                      value={formData.cpf} 
                      onChange={handleChange}
                      onFocus={() => handleFocus('cpf')}
                      onBlur={() => handleBlur('cpf')}
                      className="h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                      placeholder="000.000.000-00" 
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="password-desktop" className="text-sm font-medium">Senha</Label>
                      <div className="relative">
                        <Lock className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.password || formData.password ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Input 
                          id="password-desktop" 
                          name="password" 
                          type={show ? "text" : "password"} 
                          value={formData.password} 
                          onChange={handleChange}
                          onFocus={() => handleFocus('password')}
                          onBlur={() => handleBlur('password')}
                          required 
                          className="pl-10 pr-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                          placeholder="••••••••" 
                        />
                        <button 
                          type="button" 
                          onClick={() => setShow(s => !s)} 
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-200" 
                          aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                        >
                          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword-desktop" className="text-sm font-medium">Confirmar senha</Label>
                      <div className="relative">
                        <Lock className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${focusedFields.confirmPassword || formData.confirmPassword ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Input 
                          id="confirmPassword-desktop" 
                          name="confirmPassword" 
                          type={showConfirm ? "text" : "password"} 
                          value={formData.confirmPassword} 
                          onChange={handleChange}
                          onFocus={() => handleFocus('confirmPassword')}
                          onBlur={() => handleBlur('confirmPassword')}
                          required 
                          className="pl-10 pr-10 h-12 text-base transition-all duration-200 focus:ring-2 focus:ring-primary/20 focus:border-primary" 
                          placeholder="••••••••" 
                        />
                        <button 
                          type="button" 
                          onClick={() => setShowConfirm(s => !s)} 
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-200" 
                          aria-label={showConfirm ? "Ocultar senha" : "Mostrar senha"}
                        >
                          {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <p>A senha deve conter pelo menos 8 caracteres, incluindo uma letra maiúscula, minúscula e um número.</p>
                  </div>
                  {error && (
                    <div className="animate-slide-up bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <svg className="h-4 w-4 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-sm text-destructive font-medium">{error}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading || !formData.email || !formData.password || !formData.confirmPassword || !formData.first_name || !formData.last_name}
                    className="w-full h-12 text-base bg-primary hover:bg-primary/90 hover:scale-105 disabled:hover:scale-100 text-primary-foreground font-medium rounded-md gap-2 transition-all duration-200 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Criando conta...
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-5 w-5" />
                        Criar conta
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-10 pb-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Já tem uma conta?{" "}
                  <Link to="/auth/login" className="text-primary hover:underline hover:text-primary/80 font-medium transition-colors duration-200">
                    Entrar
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
