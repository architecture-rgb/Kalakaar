"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  isTheme,
  THEME_OVERRIDE_STYLE_ID,
  THEME_STORAGE_KEY,
  type Theme,
} from "@/lib/theme";

interface ThemeContextValue {
  theme: Theme | null;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const themeSubscribers = new Set<() => void>();
let activeTheme: Theme | null = null;

function readSavedTheme(): Theme | null {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(saved) ? saved : null;
  } catch (error) {
    console.error("Could not read the saved theme preference.", error);
    return null;
  }
}

function getDeviceTheme(): Theme {
  // First-time visitors always get the light theme; the OS-level dark
  // preference is intentionally not inherited.
  return "light";
}

function applyTheme(theme: Theme | null) {
  const override = document.getElementById(THEME_OVERRIDE_STYLE_ID);
  if (!(override instanceof HTMLStyleElement) || !override.sheet) {
    console.error("Could not find the theme override stylesheet.");
    return;
  }

  const targetRule = override.sheet.cssRules[0];
  if (!(targetRule instanceof CSSStyleRule)) {
    console.error("The theme override stylesheet has no target rule.");
    return;
  }

  if (!theme) {
    targetRule.style.cssText = "";
    return;
  }

  const sourceRule = findThemeRule(theme);
  if (!sourceRule) {
    console.error(`Could not find the ${theme} theme palette.`);
    return;
  }

  targetRule.style.cssText = sourceRule.style.cssText;
  targetRule.style.setProperty("color-scheme", theme);
}

function findPaletteRule(rules: CSSRuleList, theme: Theme): CSSStyleRule | null {
  const palette = theme === "light" ? "default" : "dark";
  for (const rule of Array.from(rules)) {
    if (
      rule instanceof CSSStyleRule &&
      rule.style.getPropertyValue("--theme-palette").trim() === palette
    ) {
      return rule;
    }

    if ("cssRules" in rule) {
      const nestedRules = (rule as CSSGroupingRule).cssRules;
      const match = findPaletteRule(nestedRules, theme);
      if (match) return match;
    }
  }
  return null;
}

function findThemeRule(theme: Theme): CSSStyleRule | null {
  for (const sheet of Array.from(document.styleSheets)) {
    if (
      sheet.href &&
      new URL(sheet.href, window.location.href).origin !== window.location.origin
    ) {
      continue;
    }
    const match = findPaletteRule(sheet.cssRules, theme);
    if (match) return match;
  }
  return null;
}

function publishTheme() {
  for (const subscriber of themeSubscribers) {
    subscriber();
  }
}

function subscribeTheme(subscriber: () => void) {
  themeSubscribers.add(subscriber);

  if (activeTheme === null) {
    const savedTheme = readSavedTheme();
    activeTheme = savedTheme ?? getDeviceTheme();
    applyTheme(savedTheme);
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
    const saved = isTheme(event.newValue) ? event.newValue : null;
    activeTheme = saved ?? getDeviceTheme();
    applyTheme(saved);
    publishTheme();
  };

  window.addEventListener("storage", onStorage);
  return () => {
    themeSubscribers.delete(subscriber);
    window.removeEventListener("storage", onStorage);
  };
}

function getThemeSnapshot() {
  return activeTheme;
}

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const subscribe = useCallback(
    (subscriber: () => void) => subscribeTheme(subscriber),
    [],
  );
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, () => null);

  const setTheme = useCallback((nextTheme: Theme) => {
    activeTheme = nextTheme;
    applyTheme(nextTheme);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }

    publishTheme();
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }
  return context;
}
