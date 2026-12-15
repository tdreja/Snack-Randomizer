import './style.css'
import { RandomizerModel, type NameEntry } from './model'
import { setupNamesRenderer } from './names-renderer'
import { setupInputRenderer } from './input-renderer'
import { setupCakeRenderer } from './cake-renderer'
import { getI18N, type I18N } from './I18N'
import { currentLanguage, nextLanguage, toStorage } from './language'
import faviconUrl from './assets/favicon.svg?inline'
import englishFlag from './flags/en.svg?inline'
import germanFlag from './flags/de.svg?inline'

const namesStorageKey = 'snack-randomizer:names'
const flags = { en: englishFlag, de: germanFlag }

window.addEventListener('load', () => {
  const favicon = document.createElement('link')
  favicon.rel = 'icon'
  favicon.type = 'image/svg+xml'
  favicon.href = faviconUrl
  document.head.append(favicon)
}, { once: true })

function loadNames(): NameEntry[] {
  try {
    const stored = localStorage.getItem(namesStorageKey) ?? localStorage.getItem('cake-randomizer:names')
    if (stored === null) return []

    const entries: unknown = JSON.parse(stored)
    if (!Array.isArray(entries)) return []

    const names = new Map<string, NameEntry>()
    for (const entry of entries as unknown[]) {
      if (!entry || typeof entry !== 'object' || !('id' in entry) || !('name' in entry)) continue

      const { id, name } = entry
      if (typeof id !== 'string' || !id || typeof name !== 'string' || names.has(id)) continue

      const savedName: NameEntry = { id, name }
      if ('muted' in entry && entry.muted === true) savedName.muted = true
      names.set(id, savedName)
    }
    return Array.from(names.values())
  } catch {
    return []
  }
}

const model = new RandomizerModel(loadNames())

function saveNames(): boolean {
  try {
    localStorage.setItem(namesStorageKey, JSON.stringify(model.getEntries()))
    return true
  } catch {
    // Keep the list usable in memory if the browser blocks storage or runs out of space.
    return false
  }
}

function importNamesFromUrl(): void {
  const url = new URL(window.location.href)
  const values = url.searchParams.getAll('add')
  if (values.length === 0) return

  const existingNames = new Set(model.getEntries().map(({ name }) => name.toLowerCase()))
  let added = false
  for (const value of values) {
    for (const part of value.split(/[,;]/)) {
      const name = part.trim()
      const key = name.toLowerCase()
      if (!name || existingNames.has(key)) continue

      model.addEntry(name)
      existingNames.add(key)
      added = true
    }
  }

  // Keep the import link available for a retry if the new names couldn't be saved.
  if (added && !saveNames()) return

  url.searchParams.delete('add')
  try {
    window.history.replaceState(window.history.state, '', url.href)
  } catch {
    // Some browsers restrict changing the query string of a standalone file URL.
  }
}

importNamesFromUrl()

const newNames = document.querySelector<HTMLInputElement>('#new-names')!
const languageButton = document.querySelector<HTMLButtonElement>('#language-btn')!
const languageFlag = languageButton.querySelector('img')!
const languageName = languageButton.querySelector('span')!
let language = currentLanguage()
const text = () => getI18N(language)

const renderCake = setupCakeRenderer(model)
const renderNames = setupNamesRenderer(model, () => newNames.focus(), renderCake, text)
const renderInputLabels = setupInputRenderer(model, newNames, renderNames, saveNames, text)

function renderLanguage(): void {
  const i18n = text()
  document.documentElement.lang = language
  document.title = i18n.title
  for (const element of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const label = i18n[element.dataset.i18n as keyof I18N]
    if (typeof label === 'string') element.textContent = label
  }

  const targetLanguage = nextLanguage(language)
  const targetI18n = getI18N(targetLanguage)
  languageButton.lang = targetLanguage
  languageButton.setAttribute('aria-label', targetI18n.switchLanguageLabel)
  languageFlag.src = flags[targetLanguage]
  languageName.textContent = targetI18n.switchToThisLanguage
  languageButton.hidden = false

  renderInputLabels()
  renderNames()
}

languageButton.addEventListener('click', () => {
  language = nextLanguage(language)
  toStorage(language)
  renderLanguage()
})

renderLanguage()
