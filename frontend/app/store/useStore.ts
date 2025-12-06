import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  tenants?: Array<{
    id: string;
    name: string;
    role: string;
  }>;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  isLoading: false,
  setUser: (user) => set({ user }),
  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
    set({ token });
  },
  setLoading: (loading) => set({ isLoading: loading }),
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },
}));

interface TenantStore {
  currentTenant: any | null;
  tenants: any[];
  setCurrentTenant: (tenant: any) => void;
  setTenants: (tenants: any[]) => void;
}

export const useTenantStore = create<TenantStore>((set) => ({
  currentTenant: null,
  tenants: [],
  setCurrentTenant: (tenant) => set({ currentTenant: tenant }),
  setTenants: (tenants) => set({ tenants }),
}));

interface DashboardStore {
  summary: any | null;
  revenueTrends: any[] | null;
  ordersByStatus: any[] | null;
  customerGrowth: any[] | null;
  setSummary: (data: any) => void;
  setRevenueTrends: (data: any[]) => void;
  setOrdersByStatus: (data: any[]) => void;
  setCustomerGrowth: (data: any[]) => void;
}

export const useDashboardStore = create<DashboardStore>((set) => ({
  summary: null,
  revenueTrends: null,
  ordersByStatus: null,
  customerGrowth: null,
  setSummary: (data) => set({ summary: data }),
  setRevenueTrends: (data) => set({ revenueTrends: data }),
  setOrdersByStatus: (data) => set({ ordersByStatus: data }),
  setCustomerGrowth: (data) => set({ customerGrowth: data }),
}));
