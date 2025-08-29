
// src/pages/admin/_components/PreferenceCard.tsx

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import {
  updateAdminPreference,
  type AdminPreference,
  type UpdateAdminPreferencePayload,
  fetchAllCategories,
} from '@/api/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'

interface PreferenceCardProps {
  preference: AdminPreference
}

export function PreferenceCard({ preference }: PreferenceCardProps) {
  const queryClient = useQueryClient()

  // Busca todas as categorias disponíveis para o seletor
  const { data: categories } = useQuery({
    queryKey: ['all-categories'],
    queryFn: fetchAllCategories,
  })

  // Mutação para atualizar a preferência com atualização otimista
  const { mutate: updatePreference, isPending } = useMutation({
    mutationFn: (data: UpdateAdminPreferencePayload) =>
      updateAdminPreference({ id: preference.id, data }),
    
    onMutate: async (newData) => {
      await queryClient.cancelQueries({ queryKey: ['admin-preferences'] })
      const previousData = queryClient.getQueryData<AdminPreference[]>(['admin-preferences'])
      
      queryClient.setQueryData<AdminPreference[]>(['admin-preferences'], (oldData = []) =>
        oldData.map((p) =>
          p.id === preference.id ? { ...p, ...newData } : p
        )
      )
      
      return { previousData }
    },
    onError: (_, __, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['admin-preferences'], context.previousData)
      }
      toast.error('Falha ao atualizar a preferência.')
    },
    onSuccess: () => {
        toast.success('Preferência atualizada com sucesso!')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-preferences'] })
    },
  })

  return (
    <Card className="border-border bg-card overflow-hidden shadow-lg hover-lift">
      <CardHeader className="flex flex-row items-center justify-between bg-gradient-luma-secondary p-4">
        <CardTitle className="text-base font-medium text-primary-foreground">
          Usuário: {preference.user.name} (ID: {preference.user.id})
        </CardTitle>
        {isPending && <Loader2 className="h-5 w-5 animate-spin text-primary-foreground" />}
      </CardHeader>
      <CardContent className="p-4 space-y-6">
        <p className="text-muted-foreground">{preference.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 1. Seletor de Categoria */}
          <div className="space-y-2">
            <Label>Atribuir Categoria</Label>
            <Select
              value={preference.assigned_category_id?.toString()}
              onValueChange={(value) =>
                updatePreference({ assigned_category_id: Number(value) })
              }
              disabled={isPending}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria..." />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id.toString()}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 2. Seletor de Status */}
          <div className="space-y-2">
            <Label>Status da Tarefa</Label>
            <Select
              value={preference.status_stage}
              onValueChange={(value: 'pending' | 'doing' | 'completed') =>
                updatePreference({ status_stage: value })
              }
              disabled={isPending}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um status..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="doing">Em Andamento</SelectItem>
                <SelectItem value="completed">Concluída</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 3. Marcar como Atendida */}
          <div className="flex items-center space-x-2 pt-6">
            <Switch
              id={`attended-${preference.id}`}
              checked={preference.is_attended}
              onCheckedChange={(checked) =>
                updatePreference({ is_attended: checked })
              }
              disabled={isPending}
            />
            <Label htmlFor={`attended-${preference.id}`}>Marcar como Atendida</Label>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
