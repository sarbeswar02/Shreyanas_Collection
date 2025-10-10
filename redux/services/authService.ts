// redux/services/authService.ts
import apiClient from './apiClient';

export type LoginPayload = { email: string; password: string };
export type SignupPayload = { name: string; email: string; password: string };

export const authService = {
  login: async (payload: LoginPayload) => {
    const res = await apiClient.post('/user/login', payload);
    // expected shape: { user: {...}, token: '...' } — adapt if backend differs
    return res.data;
  },

  signup: async (payload: SignupPayload) => {
    const res = await apiClient.post('/user/signup', payload);
    return res.data;
  },

  me: async () => {
    const res = await apiClient.get('/user/me');
    return res.data;
  },

  logout: async () => {
    // optional: call backend logout if available
    try {
      await apiClient.post('/user/logout');
    } catch (e) {
      // ignore failures
    }
  },
};
