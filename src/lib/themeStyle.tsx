import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useI18n } from "./i18n.tsx";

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
  titleTr: string;
  description: string;
  descriptionTr: string;
}

export const NEUTRAL_MODULES: Record<number, NeutralModuleLabel> = {
  1: {
    id: 1,
    titleDe: "Modul 1 · Grundlagen",
    titleEn: "Foundations & Global Reading",
    titleTr: "Temeller ve Genel Okuma",
    description: "Short everyday texts, core sentence connectors, and global reading strategies.",
    descriptionTr: "Kısa günlük metinler, temel bağlaçlar ve genel okuma stratejileri.",
  },
  2: {
    id: 2,
    titleDe: "Modul 2 · Alltag & Anzeigen",
    titleEn: "Everyday Notices & Listening",
    titleTr: "Günlük İlanlar ve Dinleme",
    description: "Selective matching of classified ads and short radio or voicemail messages.",
    descriptionTr: "İlan eşleştirme, kısa radyo duyuruları ve sesli mesajlarla seçici anlama.",
  },
  3: {
    id: 3,
    titleDe: "Modul 3 · Grammatik & Lücken",
    titleEn: "Grammar & Cloze Practice",
    titleTr: "Dilbilgisi ve Boşluk Doldurma",
    description: "Two-way prepositions, adjective endings, and multiple-choice cloze accuracy.",
    descriptionTr: "İki yönlü edatlar, sıfat çekimleri ve çoktan seçmeli boşluk doldurma doğruluğu.",
  },
  4: {
    id: 4,
    titleDe: "Modul 4 · Detail & Briefe",
    titleEn: "Detail Reading & Letters",
    titleTr: "Detaylı Okuma ve Mektuplar",
    description: "Newspaper-style comprehension texts and structured B1 email writing.",
    descriptionTr: "Gazete tarzı anlama metinleri ve yapılandırılmış B1 e-posta yazımı.",
  },
  5: {
    id: 5,
    titleDe: "Modul 5 · Hörverstehen D-A-CH",
    titleEn: "Interviews & Announcements",
    titleTr: "Röportajlar ve Anonslar",
    description: "Longer German, Austrian, and Swiss interviews plus public announcements.",
    descriptionTr: "Almanya, Avusturya ve İsviçre aksanlarıyla uzun röportajlar ve anonslar.",
  },
  6: {
    id: 6,
    titleDe: "Modul 6 · Stil & Register",
    titleEn: "Style, Register & Word Bank",
    titleTr: "Üslup, Düzey ve Kelime Bankası",
    description: "Konjunktiv II, passive voice, formal vs. informal phrasing, and word banks.",
    descriptionTr: "Konjunktiv II, edilgen çatı, resmi / samimi ifadeler ve kelime bankası.",
  },
  7: {
    id: 7,
    titleDe: "Modul 7 · Mündlicher Ausdruck",
    titleEn: "Speaking & Joint Planning",
    titleTr: "Konuşma ve Ortak Planlama",
    description: "Introductions, expressing opinions on a topic, and collaborative planning.",
    descriptionTr: "Tanışma, bir konu hakkında görüş bildirme ve ortak plan yapma.",
  },
  8: {
    id: 8,
    titleDe: "Modul 8 · Gesamtsimulation",
    titleEn: "Full 300-Point Mock Exam",
    titleTr: "Tam 300 Puanlık Deneme",
    description: "Complete timed telc Deutsch B1 simulation across all written and oral parts.",
    descriptionTr: "Tüm yazılı ve sözlü bölümleri kapsayan süreli telc Deutsch B1 simülasyonu.",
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
  const { isTr } = useI18n();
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
        ? isTr
          ? "DeutschDeck — telc Deutsch B1 Stüdyosu"
          : "DeutschDeck — telc Deutsch B1 Studio"
        : isTr
          ? "DeutschDeck — Hikâye Modu telc Deutsch B1 Stüdyosu"
          : "DeutschDeck — Storybook telc Deutsch B1 Studio";
  }, [themeStyle, isTr]);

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
