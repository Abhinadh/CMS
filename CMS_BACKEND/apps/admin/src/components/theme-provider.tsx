"use client";

import * as React from "react";

type ThemeContextValue = {
  theme: string;
  resolvedTheme: string;
  setTheme: (theme: string) => void;
};

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "dark",
  resolvedTheme: "dark",
  setTheme: () => undefined,
});

type ThemeProviderProps = {
  children: React.ReactNode;
  attribute?: "class" | `data-${string}`;
  defaultTheme?: string;
  enableSystem?: boolean;
};

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "dark",
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState(defaultTheme);

  const setTheme = React.useCallback((nextTheme: string) => {
    setThemeState(nextTheme);
    try {
      window.localStorage.setItem("theme", nextTheme);
    } catch {
      // Theme selection still works for the current page if storage is unavailable.
    }
  }, []);

  React.useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("theme");
      if (savedTheme) setThemeState(savedTheme);
    } catch {
      // Keep the configured default when browser storage is unavailable.
    }
  }, []);

  React.useEffect(() => {
    const root = document.documentElement;
    if (attribute === "class") {
      root.classList.remove("light", "dark");
      root.classList.add(theme);
    } else {
      root.setAttribute(attribute, theme);
    }
  }, [attribute, theme]);

  const value = React.useMemo(
    () => ({ theme, resolvedTheme: theme, setTheme }),
    [theme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return React.useContext(ThemeContext);
}
