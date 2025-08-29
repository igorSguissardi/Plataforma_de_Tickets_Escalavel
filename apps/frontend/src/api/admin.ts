// src/api/admin.ts

import type { Category } from '@/types/user' // Reutilize seus tipos existentes
// import { api } from '@/lib/axios'

// Tipos específicos para o painel de admin
export interface AdminPreference {
  id: number
  description: string
  status_stage: 'pending' | 'doing' | 'completed'
  is_attended: boolean
  assigned_category_id: number | null
  user: {
    id: number
    name: string
  }
}

export interface UpdateAdminPreferencePayload {
  status_stage?: 'pending' | 'doing' | 'completed'
  assigned_category_id?: number
  is_attended?: boolean
}

// MOCK: Busca a lista de preferências para o painel
export async function fetchAdminPreferences(): Promise<AdminPreference[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: 1,
          description: 'Lorem in louten page Lorem in louten page Lorem in louten page Lorem in louten page',
          status_stage: 'pending',
          is_attended: false,
          assigned_category_id: null,
          user: { id: 101, name: 'User 1' },
        },
        {
          id: 2,
          description: 'Lorem in louten page Lorem in louten page Lorem in louten page Lorem in louten page',
          status_stage: 'pending',
          is_attended: false,
          assigned_category_id: null,
          user: { id: 102, name: 'User 2' },
        },
        // ...adicione mais mocks se quiser
      ])
    }, 500) // 500ms de delay para simular rede
  })
}

// MOCK: Atualiza uma preferência específica
export async function updateAdminPreference({
  id,
  data,
}: {
  id: number
  data: UpdateAdminPreferencePayload
}): Promise<AdminPreference> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id,
        description: 'Lorem in louten page Lorem in louten page Lorem in louten page Lorem in louten page',
        status_stage: data.status_stage ?? 'pending',
        is_attended: data.is_attended ?? false,
        assigned_category_id: data.assigned_category_id ?? null,
        user: { id: 101, name: 'User 1' },
      })
    }, 300)
  })
}

// MOCK: Busca todas as categorias
export async function fetchAllCategories(): Promise<Category[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: '1', name: 'Categoria 1' },
        { id: '2', name: 'Categoria 2' },
        { id: '3', name: 'Categoria 3' },
      ])
    }, 300)
  })
}