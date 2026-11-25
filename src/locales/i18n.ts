import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import kk from './kk.json';
import ru from './ru.json';

export const languages = ['en', 'kk', 'ru'] as const;
export type Language = typeof languages[number];
const storageKey = 'collegegram.language';

export function supportedLanguage(value: string | null | undefined): Language | null {
  const code = value?.split(/[-_]/)[0]?.toLowerCase();
  return languages.find(language => language === code) ?? null;
}

function deviceLanguage(): Language {
  const locale = getLocales()[0];
  return supportedLanguage(locale?.languageCode ?? locale?.languageTag) ?? 'en';
}

const initialization = i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, kk: { translation: kk }, ru: { translation: ru } },
  lng: deviceLanguage(),
  fallbackLng: 'en',
  supportedLngs: [...languages],
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export const languageReady = initialization.then(() => AsyncStorage.getItem(storageKey))
  .then(saved => {
    const language = supportedLanguage(saved);
    return language ? i18n.changeLanguage(language) : undefined;
  })
  .catch(() => undefined);

export async function selectLanguage(language: Language) {
  await i18n.changeLanguage(language);
  await AsyncStorage.setItem(storageKey, language);
}

export default i18n;
