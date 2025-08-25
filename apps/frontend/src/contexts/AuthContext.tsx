// src/contexts/AuthContext.tsx

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  type ReactNode,
  useContext,
  useState,
} from 'react';
import type { UserProfile } from '@/types/user';
import { login, logout as logoutApi, checkAuth, register as registerApi } from '@/api/auth';
import type { AuthContextType } from '@/types/auth';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const queryClient = useQueryClient();

  // isLoadingAuthCheck vai controlar o estado de "carregando" inicial
  const { isLoading: isLoadingAuthCheck } = useQuery({
    queryKey: ['authCheck'],
    queryFn: async () => {
      try {
        const userData = await checkAuth();
        setUser(userData);
        return userData;
      } catch (error) {
        setUser(null);
        return null;
      }
    },
    retry: false,
    refetchOnWindowFocus: false,
  });

  const { mutateAsync: loginMutation } = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      return await login(email, password);
    },
    onSuccess: (data) => {
      const names = data.full_name?.trim().split(' ') || [];
      const first = names[0] || '';
      const last = names.slice(1).join(' ');
      const userData: UserProfile = {
        id: data.user_id,
        email: data.email,
        first_name: first,
        last_name: last,
        full_name: data.full_name || `${first} ${last}`.trim(),
        is_active: true,
        is_admin: data.is_admin
      };
      setUser(userData);
      queryClient.setQueryData(['authCheck'], userData);
      // Persist minimal session (opcional: cookies já estão setados)
      localStorage.setItem('auth_user', JSON.stringify(userData));
    },
  });
  
  const { mutateAsync: registerMutation } = useMutation({
    mutationFn: registerApi,
    onSuccess: (_data, variables) => {
      // Após registrar, opcionalmente realizar login automático
      if (variables.email && (variables as any).password) {
        loginMutation({ email: variables.email, password: (variables as any).password });
      }
    }
  });

  const { mutate: logoutMutation } = useMutation({
    mutationFn: logoutApi,
    onError: (error) => {
      console.error('Falha ao invalidar a sessão no servidor:', error);
    },
  });

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth_user');
    logoutMutation();
    // Limpa os dados do usuário do cache sem limpar tudo
    queryClient.setQueryData(['authCheck'], null);
  };

  const refreshUser = async () => {
    try {
      const userData = await checkAuth();
      setUser(userData);
      queryClient.setQueryData(['authCheck'], userData);
      return userData;
    } catch {
      logout();
      return null;
    }
  };

  // Estado de autenticação derivado do objeto 'user'
  const isAuthenticated = !!user;

  const value: AuthContextType = {
    user,
    isAuthenticated,
    login: loginMutation,
    register: registerMutation,
    logout,
    isLoading: isLoadingAuthCheck, // O carregamento só acontece na verificação inicial
    refreshUser,
  } as any;

  // Mostra "Carregando" apenas na primeira vez que o app abre
  if (isLoadingAuthCheck) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 p-8 rounded-xl bg-card border border-border shadow-lg">
          <span className="text-lg font-semibold text-primary animate-pulse">Carregando sessão...</span>
          <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
          </svg>
        </div>
      </div>
    )
  }

  // MOCK: Ignora loading e autentica instantaneamente em desenvolvimento
  if (import.meta.env.DEV) {
    return <AuthContext.Provider value={{
      user: {
        id: 'dev-user',
        email: 'dev@pulse.com',
        first_name: 'Dev',
        last_name: 'User',
        full_name: 'Dev User',
        is_active: true,
        is_admin: true
      },
      isAuthenticated: true,
      login: async () => {},
      register: async () => {},
      logout: () => {},
      isLoading: false,
      refreshUser: async () => null
    } as any}>{children}</AuthContext.Provider>
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// O custom hook useAuth permanece o mesmo
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}