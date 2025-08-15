import type { UserProfile } from '@/types/user';

import type { UserCreate } from "@/api/auth";

export interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<any>;
  register: (userData: UserCreate) => Promise<any>;
  logout: () => void;
  isLoading: boolean;
  refreshUser?: () => Promise<UserProfile | null>;
}