import type translationEn from '~pipraAssets/locales/en.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: {
      // Pick the type of the main language only.
      translation: typeof translationEn
    }
  }
}
