import './style.css'
import { RandomizerModel, type NameEntry } from './model'
import { setupNamesRenderer } from './names-renderer'
import { setupInputRenderer } from './input-renderer'
import { setupCakeRenderer } from './cake-renderer'

const namesStorageKey = 'cake-randomizer:names'

function loadNames(): NameEntry[] {
  try {
    const stored = localStorage.getItem(namesStorageKey)
    if (stored === null) return []

    const entries: unknown = JSON.parse(stored)
    if (!Array.isArray(entries)) return []

    const names = new Map<string, NameEntry>()
    for (const entry of entries as unknown[]) {
      if (!entry || typeof entry !== 'object' || !('id' in entry) || !('name' in entry)) continue

      const { id, name } = entry
      if (typeof id === 'string' && id && typeof name === 'string' && !names.has(id)) names.set(id, { id, name })
    }
    return Array.from(names.values())
  } catch {
    return []
  }
}

const model = new RandomizerModel(loadNames())
const newNames = document.querySelector<HTMLInputElement>('#new-names')!
const renderCake = setupCakeRenderer(model)
const renderNames = setupNamesRenderer(model, () => newNames.focus(), renderCake)
setupInputRenderer(model, newNames, renderNames, () => {
  try {
    localStorage.setItem(namesStorageKey, JSON.stringify(model.getEntries()))
  } catch {
    // Keep the list usable in memory if the browser blocks storage or runs out of space.
  }
})
renderNames()
