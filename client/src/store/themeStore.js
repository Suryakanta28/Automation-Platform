import { create } from 'zustand';

export const useThemeStore = create((set, get) => ({
  theme: 'dark',

  initTheme: () => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('agentflow_theme');
    const isDark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = isDark ? 'dark' : 'light';

    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }

    set({ theme: initialTheme });
  },

  setTheme: (newTheme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('agentflow_theme', newTheme);
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      }
    }
    set({ theme: newTheme });
  },

  toggleTheme: () => {
    const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(nextTheme);
  },
}));

export default useThemeStore;
