// UI translation layer: current locale (persisted on the device) and the `useT()` hook.
// Add a string: put the key in locales/fr.ts, then in ar.ts and en.ts (the typecheck enforces it).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_LOCALE, isLocale, translate, type Locale, type Message, type Params } from '../core/i18n';
import ar from './locales/ar';
import en from './locales/en';
import fr, { type MessageKey } from './locales/fr';

export type { MessageKey };

export const catalogs: Record<Locale, Record<MessageKey, Message>> = { fr, ar, en };

type LocaleState = { locale: Locale; setLocale: (l: Locale) => void };

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      setLocale: (locale) => set({ locale }),
    }),
    {
      name: 'ui-locale',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ locale: s.locale }),
      merge: (persisted, current) => {
        const l = (persisted as Partial<LocaleState> | undefined)?.locale;
        return { ...current, locale: isLocale(l) ? l : DEFAULT_LOCALE };
      },
    },
  ),
);

export type TFunction = (key: MessageKey, params?: Params) => string;

export function makeT(locale: Locale): TFunction {
  return (key, params) => translate(locale, catalogs[locale], key, params, catalogs.fr);
}

/** Translation function for the current UI locale; re-renders when the locale changes. */
export function useT(): TFunction {
  const locale = useLocaleStore((s) => s.locale);
  return makeT(locale);
}
