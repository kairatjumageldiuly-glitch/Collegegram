# Localization

Add each product-controlled string under the same key in `en.json`, `kk.json`, and `ru.json`. English is the fallback. Use `useTranslation()` in React components and `t('namespace.key')` in rendering and accessibility props. Keep user-authored content unchanged. For a new language, add its JSON resource, code, and selector label in `i18n.ts` and Settings; check key parity and device layout. The saved language takes precedence over device locale.
