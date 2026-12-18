"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLocale = "en" | "bn";

const DICT: Record<AppLocale, Record<string, string>> = {
  en: {
    "nav.home": "Home",
    "nav.events": "Events",
    "nav.services": "Services",
    "nav.packages": "Packages",
    "nav.about": "About",
    "nav.blog": "Blog",
    "nav.guide": "Guide",
    "nav.aiPhoto": "AI Photo Finder",
    "nav.signIn": "Sign In",
    "cta.requestQuote": "Talk to Planner",
    "cta.buildEvent": "Build Custom Event",
  },
  bn: {
    "nav.home": "হোম",
    "nav.events": "ইভেন্ট",
    "nav.services": "সার্ভিস",
    "nav.packages": "প্যাকেজ",
    "nav.about": "আমাদের সম্পর্কে",
    "nav.blog": "ব্লগ",
    "nav.guide": "গাইড",
    "nav.aiPhoto": "AI ফটো ফাইন্ডার",
    "nav.signIn": "লগইন",
    "cta.requestQuote": "প্ল্যানারের সাথে কথা বলুন",
    "cta.buildEvent": "কাস্টম ইভেন্ট বানান",
  },
};

interface LanguageContextValue {
  locale: AppLocale;
  setLocale: (loc: AppLocale) => void;
  toggleLocale: () => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  toggleLocale: () => {},
  t: (k, fb) => fb || k,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("eventora_locale");
      if (saved === "en" || saved === "bn") {
        setLocaleState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLocale = (loc: AppLocale) => {
    setLocaleState(loc);
    try {
      localStorage.setItem("eventora_locale", loc);
    } catch {
      // ignore
    }
  };

  const toggleLocale = () => setLocale(locale === "en" ? "bn" : "en");

  const t = (key: string, fallback?: string) => DICT[locale]?.[key] || DICT.en[key] || fallback || key;

  return (
    <LanguageContext.Provider value={{ locale, setLocale, toggleLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
