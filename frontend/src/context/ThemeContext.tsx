import { createContext, useContext, useEffect } from 'react';

// Dark mode only per SaaS spec
type Theme = 'dark';

interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const initialState: ThemeProviderState = {
  theme: 'dark',
  setTheme: () => null, // No-op
};

const ThemeContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light');
    root.classList.add('dark');
  }, []);

  return <ThemeContext.Provider value={initialState}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
