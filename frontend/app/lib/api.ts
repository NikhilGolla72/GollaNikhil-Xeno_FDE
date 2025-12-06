import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  register: (data: { email: string; password: string; firstName?: string; lastName?: string }) =>
    apiClient.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    apiClient.post('/auth/login', data),
  getMe: () => apiClient.get('/auth/me'),
};

export const tenants = {
  create: (data: any) => apiClient.post('/tenants', data),
  list: () => apiClient.get('/tenants'),
  get: (id: string) => apiClient.get(`/tenants/${id}`),
};

export const analytics = {
  getSummary: (tenantId: string) =>
    apiClient.get('/analytics/summary', { params: { tenantId } }),
  getRevenueTrends: (tenantId: string, startDate?: string, endDate?: string) =>
    apiClient.get('/analytics/revenue-trends', {
      params: { tenantId, startDate, endDate },
    }),
  getOrdersByStatus: (tenantId: string) =>
    apiClient.get('/analytics/orders-by-status', { params: { tenantId } }),
  getCustomerGrowth: (tenantId: string) =>
    apiClient.get('/analytics/customer-growth', { params: { tenantId } }),
};

export const sync = {
  trigger: (tenantId: string) =>
    apiClient.post('/sync/trigger', {}, { params: { tenantId } }),
  getStatus: (tenantId: string) =>
    apiClient.get('/sync/status', { params: { tenantId } }),
};

export default apiClient;
