// src/api/user.ts

import { api } from '@/lib/axios'

// Tipo de dados do perfil do usuário
export interface UserProfile {
  id: string
  email: string
  first_name: string
  last_name: string
  full_name?: string
  cpf?: string
  phone?: string
  birth_date?: string
  is_active: boolean
  is_admin: boolean
}

// Tipo de dados para a atualização do perfil
export interface UpdateProfileData {
  first_name: string
  last_name: string
  phone?: string
}

export interface HomeFeedItem {
  id: number
  user_id: number // ou string, dependendo da sua API
  summary: string
  created_at: string // É sempre bom ter um timestamp
}

// NOVO: Define a estrutura da resposta completa da API do feed
export interface FetchHomeFeedResponse {
  feed: HomeFeedItem[]
}

export interface Category {
  id: string
  name: string
}


// --- CHAMADAS REAIS À API ---

// Busca os dados do usuário autenticado
export async function fetchUserProfile(): Promise<UserProfile> {
  const response = await api.get('/auth/me')
  return response.data
}

// Atualiza os dados do perfil
export async function updateUserProfile(
  data: UpdateProfileData
): Promise<{ success: boolean; user: UserProfile }> {
  const response = await api.put('/auth/profile', data)
  return response.data
}

// Tipo para os dados de atualização de senha, alinhado com a API
export type UpdatePasswordData = {
  current_password: string
  new_password: string
  new_password_confirmation: string
}

// Função que chama o endpoint real para atualizar a senha
export async function updatePassword(data: UpdatePasswordData) {
  const response = await api.post('/auth/change-password', data)
  return response.data
}
