import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemeStyle = "standard" | "lotr";

export const THEME_STYLE_STORAGE_KEY = "deutschdeck-theme-style";
const LEGACY_THEME_STYLE_STORAGE_KEY = "mellon-theme-style";

export function loadStoredThemeStyle(): ThemeStyle {
  if (typeof window === "undefined") return "standard";
  try {
    const stored =
      window.localStorage.getItem(THEME_STYLE_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_THEME_STYLE_STORAGE_KEY);
    return stored === "lotr" ? "lotr" : "standard";
  } catch {
    return "standard";
  }
}

export interface NeutralModuleLabel {
  id: number;
  titleDe: string;
  titleEn: string;
  description: string;
}

export const NEUTRAL_MODULES: Record<number, NeutralModuleLabel> = {
  1: {
    id: 1,
    titleDe: "Modul 1 · Grundlagen",
    titleEn: "Foundations & Global Reading",
    description: "Short everyday texts, core sentence connectors, and global reading strategies.",
  },
  2: {
    id: 2,
    titleDe: "Modul 2 · Alltag & Anzeigen",
    titleEn: "Everyday Notices & Listening",
    description: "Selective matching of classified ads and short radio or voicemail messages.",
  },
  3: {
    id: 3,
    titleDe: "Modul 3 · Grammatik & Lücken",
    titleEn: "Grammar & Cloze Practice",
    description: "Two-way prepositions, adjective endings, and multiple-choice cloze accuracy.",
  },
  4: {
    id: 4,
    titleDe: "Modul 4 · Detail & Briefe",
    titleEn: "Detail Reading & Letters",
    description: "Newspaper-style comprehension texts and structured B1 email writing.",
  },
  5: {
    id: 5,
    titleDe: "Modul 5 · Hörverstehen D-A-CH",
    titleEn: "Interviews & Announcements",
    description: "Longer German, Austrian, and Swiss interviews plus public announcements.",
  },
  6: {
    id: 6,
    titleDe: "Modul 6 · Stil & Register",
    titleEn: "Style, Register & Word Bank",
    description: "Konjunktiv II, passive voice, formal vs. informal phrasing, and word banks.",
  },
  7: {
    id: 7,
    titleDe: "Modul 7 · Mündlicher Ausdruck",
    titleEn: "Speaking & Joint Planning",
    description: "Introductions, expressing opinions on a topic, and collaborative planning.",
  },
  8: {
    id: 8,
    titleDe: "Modul 8 · Gesamtsimulation",
    titleEn: "Full 300-Point Mock Exam",
    description: "Complete timed telc Deutsch B1 simulation across all written and oral parts.",
  },
};

interface ThemeStyleContextValue {
  themeStyle: ThemeStyle;
  isStandard: boolean;
  setThemeStyle: (next: ThemeStyle) => void;
  toggleThemeStyle: () => void;
}

const ThemeStyleContext = createContext<ThemeStyleContextValue>({
  themeStyle: "standard",
  isStandard: true,
  setThemeStyle: () => {},
  toggleThemeStyle: () => {},
});

export const ThemeStyleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeStyle, setThemeStyleState] = useState<ThemeStyle>(loadStoredThemeStyle);

  const setThemeStyle = useCallback((next: ThemeStyle) => {
    setThemeStyleState(next);
    document.documentElement.dataset.style = next;
    try {
      window.localStorage.setItem(THEME_STYLE_STORAGE_KEY, next);
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const toggleThemeStyle = useCallback(() => {
    setThemeStyle(themeStyle === "standard" ? "lotr" : "standard");
  }, [themeStyle, setThemeStyle]);

  useEffect(() => {
    document.documentElement.dataset.style = themeStyle;
    document.title =
      themeStyle === "standard"
        ? "DeutschDeck — telc Deutsch B1 Studio"
        : "DeutschDeck — Storybook telc Deutsch B1 Studio";
  }, [themeStyle]);

  return (
    <ThemeStyleContext.Provider
      value={{
        themeStyle,
        isStandard: themeStyle === "standard",
        setThemeStyle,
        toggleThemeStyle,
      }}
    >
      {children}
    </ThemeStyleContext.Provider>
  );
};

export function useThemeStyle(): ThemeStyleContextValue {
  return useContext(ThemeStyleContext);
}
