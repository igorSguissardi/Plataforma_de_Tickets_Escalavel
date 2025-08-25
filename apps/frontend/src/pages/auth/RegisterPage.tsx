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
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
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

  const inputBase = "h-12 text-base"
  const inputIconBase = "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* Mobile */}
      <div className="lg:hidden flex min-h-screen py-8 px-4">
        <div className="w-full flex items-center justify-center">
          <div className="w-full max-w-sm">
            <Card className="w-full shadow-md border border-border/50 bg-card">
              <form onSubmit={onSubmit} className="space-y-2">
                <CardHeader className="space-y-2 text-center pb-4">
                  <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">Criar conta</CardTitle>
                  <p className="text-sm text-muted-foreground">Preencha seus dados para se cadastrar</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first_name" className="text-sm font-medium">Nome</Label>
                      <div className="relative">
                        <User className={inputIconBase} />
                        <Input id="first_name" name="first_name" value={formData.first_name} onChange={handleChange} required className={`pl-10 ${inputBase}`} placeholder="Nome" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name" className="text-sm font-medium">Sobrenome</Label>
                      <Input id="last_name" name="last_name" value={formData.last_name} onChange={handleChange} required className={inputBase} placeholder="Sobrenome" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">E-mail</Label>
                    <div className="relative">
                      <Mail className={inputIconBase} />
                      <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required className={`pl-10 ${inputBase}`} placeholder="voce@email.com" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium">Telefone</Label>
                      <div className="relative">
                        <Phone className={inputIconBase} />
                        <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} className={`pl-10 ${inputBase}`} placeholder="(11) 99999-9999" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="birth_date" className="text-sm font-medium">Data de nascimento</Label>
                      <div className="relative">
                        <Calendar className={inputIconBase} />
                        <Input id="birth_date" name="birth_date" type="date" value={formData.birth_date} onChange={handleChange} className={`pl-10 ${inputBase}`} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cpf" className="text-sm font-medium">CPF</Label>
                    <Input id="cpf" name="cpf" value={formData.cpf} onChange={handleChange} className={inputBase} placeholder="000.000.000-00" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium">Senha</Label>
                    <div className="relative">
                      <Lock className={inputIconBase} />
                      <Input id="password" name="password" type={show ? "text" : "password"} value={formData.password} onChange={handleChange} required className={`pl-10 pr-10 ${inputBase}`} placeholder="••••••••" />
                      <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" aria-label={show ? "Ocultar senha" : "Mostrar senha"}>
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirmar senha</Label>
                    <div className="relative">
                      <Lock className={inputIconBase} />
                      <Input id="confirmPassword" name="confirmPassword" type={show ? "text" : "password"} value={formData.confirmPassword} onChange={handleChange} required className={`pl-10 ${inputBase}`} placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <p>A senha deve conter pelo menos 8 caracteres, incluindo uma letra maiúscula, minúscula e um número.</p>
                  </div>
                  {error && <p className="text-sm text-destructive text-center">{error}</p>}
                </CardContent>
                <CardFooter className="pt-2">
                  <Button type="submit" disabled={loading} className="w-full h-12 text-base bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-md gap-2">
                    <UserPlus className="h-5 w-5" />
                    {loading ? "Criando conta..." : "Criar conta"}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Já tem uma conta?{" "}
                  <Link to="/auth/login" className="text-primary hover:underline font-medium">
                    Entrar
                  </Link>
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:min-h-screen">
        {/* Coluna esquerda */}
        <div className="flex items-center justify-center p-10 bg-muted/50">
          <div className="w-full max-w-lg">
            <div className="relative overflow-hidden rounded-xl h-[560px] w-full bg-cover bg-center border border-border/50 shadow-sm" style={{ backgroundImage: "url('/concert-stage.png')" }}>
              <div className="absolute inset-0 bg-primary/60" />
              <div className="absolute bottom-0 left-0 right-0 p-10 text-primary-foreground space-y-6">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight mb-2">Crie sua conta</h2>
                  <p className="text-sm text-primary-foreground/90">Registre-se para comprar ingressos, acompanhar eventos e muito mais.</p>
                </div>
                <ul className="space-y-4 text-sm">
                  <li className="flex items-center gap-3"><div className="w-2 h-2 bg-white/90 rounded-full" /><span className="opacity-90">Compre ingressos para os melhores eventos</span></li>
                  <li className="flex items-center gap-3"><div className="w-2 h-2 bg-white/90 rounded-full" /><span className="opacity-90">Acompanhe seus ingressos e pedidos</span></li>
                  <li className="flex items-center gap-3"><div className="w-2 h-2 bg-white/90 rounded-full" /><span className="opacity-90">Receba alertas de novos eventos</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        {/* Coluna direita */}
        <div className="flex items-center justify-center p-10 bg-background">
          <div className="w-full max-w-2xl">
            <Card className="w-full shadow-sm border border-border/50 bg-card">
              <form onSubmit={onSubmit} className="space-y-2">
                <CardHeader className="space-y-2 pb-4">
                  <CardTitle className="text-3xl font-semibold tracking-tight text-foreground">Crie sua conta</CardTitle>
                  <p className="text-sm text-muted-foreground">Preencha seus dados para se cadastrar</p>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="first_name-desktop" className="text-sm font-medium">Nome</Label>
                      <div className="relative">
                        <User className={inputIconBase} />
                        <Input id="first_name-desktop" name="first_name" value={formData.first_name} onChange={handleChange} required className={`pl-10 ${inputBase}`} placeholder="Nome" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name-desktop" className="text-sm font-medium">Sobrenome</Label>
                      <Input id="last_name-desktop" name="last_name" value={formData.last_name} onChange={handleChange} required className={inputBase} placeholder="Sobrenome" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email-desktop" className="text-sm font-medium">E-mail</Label>
                    <div className="relative">
                      <Mail className={inputIconBase} />
                      <Input id="email-desktop" name="email" type="email" value={formData.email} onChange={handleChange} required className={`pl-10 ${inputBase}`} placeholder="voce@email.com" />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="phone-desktop" className="text-sm font-medium">Telefone</Label>
                      <div className="relative">
                        <Phone className={inputIconBase} />
                        <Input id="phone-desktop" name="phone" value={formData.phone} onChange={handleChange} className={`pl-10 ${inputBase}`} placeholder="(11) 99999-9999" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="birth_date-desktop" className="text-sm font-medium">Data de nascimento</Label>
                      <div className="relative">
                        <Calendar className={inputIconBase} />
                        <Input id="birth_date-desktop" name="birth_date" type="date" value={formData.birth_date} onChange={handleChange} className={`pl-10 ${inputBase}`} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cpf-desktop" className="text-sm font-medium">CPF</Label>
                    <Input id="cpf-desktop" name="cpf" value={formData.cpf} onChange={handleChange} className={inputBase} placeholder="000.000.000-00" />
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="password-desktop" className="text-sm font-medium">Senha</Label>
                      <div className="relative">
                        <Lock className={inputIconBase} />
                        <Input id="password-desktop" name="password" type={show ? "text" : "password"} value={formData.password} onChange={handleChange} required className={`pl-10 pr-10 ${inputBase}`} placeholder="••••••••" />
                        <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" aria-label={show ? "Ocultar senha" : "Mostrar senha"}>
                          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword-desktop" className="text-sm font-medium">Confirmar senha</Label>
                      <div className="relative">
                        <Lock className={inputIconBase} />
                        <Input id="confirmPassword-desktop" name="confirmPassword" type={show ? "text" : "password"} value={formData.confirmPassword} onChange={handleChange} required className={`pl-10 ${inputBase}`} placeholder="••••••••" />
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <p>A senha deve conter pelo menos 8 caracteres, incluindo uma letra maiúscula, minúscula e um número.</p>
                  </div>
                  {error && <p className="text-sm text-destructive text-center">{error}</p>}
                </CardContent>
                <CardFooter className="pt-2">
                  <Button type="submit" disabled={loading} className="w-full h-12 text-base bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-md gap-2">
                    <UserPlus className="h-5 w-5" />
                    {loading ? "Criando conta..." : "Criar conta"}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-10 pb-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Já tem uma conta?{" "}
                  <Link to="/auth/login" className="text-primary hover:underline font-medium">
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
