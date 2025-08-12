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
    
    // Verifica se a senha tem pelo menos 8 caracteres, uma maiúscula, minúscula e número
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
    
    if (!validatePassword()) {
      return
    }
    
    setLoading(true)
    
    try {
      const { confirmPassword, ...userData } = formData
      
      await register(userData)
      
      toast.success("Conta criada com sucesso!", {
        description: "Você já pode fazer login com suas credenciais"
      })
      
      navigate("/auth/login")
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        'Erro ao criar conta. Tente novamente mais tarde.'
      
      setError(errorMessage)
      toast.error("Erro ao criar conta", {
        description: errorMessage
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
      {/* Layout Mobile - Formulário primeiro */}
      <div className="lg:hidden flex min-h-screen">
        <div className="w-full flex items-center justify-center p-4">
          <div className="w-full max-w-sm">
            <Card className="w-full shadow-xl border-0 bg-white">
              <form onSubmit={onSubmit}>
                <CardHeader className="space-y-1 text-center pb-6">
                  <CardTitle className="text-xl font-semibold text-gray-900">Criar conta</CardTitle>
                  <p className="text-sm text-gray-600">Preencha seus dados para se cadastrar</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="first_name" className="text-sm font-medium text-gray-700">Nome</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          id="first_name"
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleChange}
                          required
                          className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                          placeholder="Nome"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name" className="text-sm font-medium text-gray-700">Sobrenome</Label>
                      <Input
                        id="last_name"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        required
                        className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        placeholder="Sobrenome"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium text-gray-700">Telefone</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="birth_date" className="text-sm font-medium text-gray-700">Data de nascimento</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          id="birth_date"
                          name="birth_date"
                          type="date"
                          value={formData.birth_date}
                          onChange={handleChange}
                          className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="cpf" className="text-sm font-medium text-gray-700">CPF</Label>
                    <Input
                      id="cpf"
                      name="cpf"
                      value={formData.cpf}
                      onChange={handleChange}
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                      placeholder="000.000.000-00"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-gray-700">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        id="password"
                        name="password"
                        type={show ? "text" : "password"}
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="pl-10 pr-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">Confirmar senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={show ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        className="pl-10 pr-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                  
                  {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                </CardContent>
                <CardFooter className="pt-6">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2.5 rounded-md flex items-center justify-center gap-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    {loading ? "Criando conta..." : "Criar conta"}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-gray-600">
                  Já tem uma conta?{" "}
                  <Link to="/auth/login" className="text-purple-600 hover:text-purple-800 underline font-medium">
                    Entrar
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
              className="relative overflow-hidden rounded-2xl h-[520px] w-full bg-cover bg-center"
              style={{
                backgroundImage: "url('/concert-audience.png')"
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <h2 className="text-2xl font-bold tracking-tight drop-shadow-lg mb-2">Crie sua conta</h2>
                <p className="text-sm text-slate-200 mb-6 drop-shadow">Registre-se para comprar ingressos, acompanhar eventos e muito mais.</p>

                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                    <span className="opacity-95">Compre ingressos para os melhores eventos</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                    <span className="opacity-95">Acompanhe seus ingressos e pedidos</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                    <span className="opacity-95">Receba alertas de novos eventos</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna direita - Formulário de cadastro */}
        <div className="flex items-center justify-center p-8 bg-white">
          <div className="w-full max-w-md">
            <Card className="w-full shadow-xl border-0">
              <form onSubmit={onSubmit}>
                <CardHeader className="space-y-1 pb-6">
                  <CardTitle className="text-xl font-semibold text-gray-900">Crie sua conta</CardTitle>
                  <p className="text-sm text-gray-600">Preencha seus dados para se cadastrar</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="first_name-desktop" className="text-sm font-medium text-gray-700">Nome</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          id="first_name-desktop"
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleChange}
                          required
                          className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                          placeholder="Nome"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name-desktop" className="text-sm font-medium text-gray-700">Sobrenome</Label>
                      <Input
                        id="last_name-desktop"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        required
                        className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        placeholder="Sobrenome"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email-desktop" className="text-sm font-medium text-gray-700">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        id="email-desktop"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone-desktop" className="text-sm font-medium text-gray-700">Telefone</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          id="phone-desktop"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="birth_date-desktop" className="text-sm font-medium text-gray-700">Data de nascimento</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          id="birth_date-desktop"
                          name="birth_date"
                          type="date"
                          value={formData.birth_date}
                          onChange={handleChange}
                          className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="cpf-desktop" className="text-sm font-medium text-gray-700">CPF</Label>
                    <Input
                      id="cpf-desktop"
                      name="cpf"
                      value={formData.cpf}
                      onChange={handleChange}
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                      placeholder="000.000.000-00"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="password-desktop" className="text-sm font-medium text-gray-700">Senha</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          id="password-desktop"
                          name="password"
                          type={show ? "text" : "password"}
                          value={formData.password}
                          onChange={handleChange}
                          required
                          className="pl-10 pr-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShow((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                        >
                          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword-desktop" className="text-sm font-medium text-gray-700">Confirmar senha</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                          id="confirmPassword-desktop"
                          name="confirmPassword"
                          type={show ? "text" : "password"}
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                          className="pl-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    <p>A senha deve conter pelo menos 8 caracteres, incluindo uma letra maiúscula, minúscula e um número.</p>
                  </div>
                  
                  {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                </CardContent>
                <CardFooter className="pt-6">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2.5 rounded-md flex items-center justify-center gap-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    {loading ? "Criando conta..." : "Criar conta"}
                  </Button>
                </CardFooter>
              </form>
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-gray-600">
                  Já tem uma conta?{" "}
                  <Link to="/auth/login" className="text-purple-600 hover:text-purple-800 underline font-medium">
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
