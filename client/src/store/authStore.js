import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem('agentflow_token') : null,
  user: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('agentflow_user') || 'null') : null,
  isAuthenticated: typeof window !== 'undefined' ? Boolean(localStorage.getItem('agentflow_token')) : false,
  isLoading: false,

  setAuth: (user, token) => {
    if (typeof window !== 'undefined') {
      if (token) localStorage.setItem('agentflow_token', token);
      if (user) localStorage.setItem('agentflow_user', JSON.stringify(user));
    }
    set({ user, token, isAuthenticated: Boolean(token) });
  },

  updateUser: (user) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('agentflow_user', JSON.stringify(user));
    }
    set({ user });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('agentflow_token');
      localStorage.removeItem('agentflow_user');
    }
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

export default useAuthStore;
