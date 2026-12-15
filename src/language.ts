export const LANGUAGES = ['en', 'de'] as const
export type Language = (typeof LANGUAGES)[number]

const DEFAULT_LANGUAGE: Language = 'en'
const storageKey = 'snack-randomizer:language'

export function currentLanguage(): Language {
  try {
    const stored = localStorage.getItem(storageKey) ?? localStorage.getItem('cake-randomizer:language')
    if (stored === 'en' || stored === 'de') return stored
  } catch {
    // Fall back to the browser language when storage is unavailable.
  }
  const [language] = navigator.language.toLowerCase().split('-')
  return language === 'de' ? 'de' : DEFAULT_LANGUAGE
}

export function toStorage(language: Language): void {
  try {
    localStorage.setItem(storageKey, language)
  } catch {
    // The chosen language still applies to the current page.
  }
}

export function nextLanguage(language: Language): Language {
  return language === 'en' ? 'de' : 'en'
}
