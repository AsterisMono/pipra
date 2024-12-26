import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import translationEn from '~pipraAssets/locales/en.json';

export const resources = {
  en: {
    translation: translationEn,
  },
} as const;
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    debug: true,

    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    resources,
  });

i18n.services.formatter!.addCached('capitalized', (_lng, _options) => {
  return value => value.charAt(0).toLocaleUpperCase() + value.slice(1);
});

export default i18n;
