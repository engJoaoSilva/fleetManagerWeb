import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';

type Mode = 'light' | 'dark';

interface ThemeContextValue {
  isDark: boolean;
  toggle: () => void;
}

const THEME_KEY = '@fleetmanager:theme';

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  toggle: () => {},
});

// Usa a escolha salva; se não houver, segue o tema do sistema
function initialMode(): Mode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // localStorage indisponível: ignora
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(initialMode);

  // As cores são variáveis CSS que mudam conforme data-theme no <html>
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      isDark: mode === 'dark',
      toggle: () => {
        const next: Mode = mode === 'dark' ? 'light' : 'dark';
        setMode(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          // ignora
        }
      },
    }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
