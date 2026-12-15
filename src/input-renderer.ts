import type { NameEntry, RandomizerModel } from './model'
import type { I18N } from './I18N'

export function setupInputRenderer(
  model: RandomizerModel,
  newNames: HTMLInputElement,
  renderNames: (message?: string) => void,
  saveNames: () => void,
  text: () => I18N,
): () => void {
  const nameList = document.querySelector<HTMLUListElement>('#names')!
  const addForm = document.querySelector<HTMLFormElement>('#add-names')!

  function localizeRow(input: HTMLInputElement, remove: HTMLButtonElement, i18n: I18N): void {
    input.setAttribute('aria-label', i18n.editNameLabel)
    remove.textContent = i18n.removeButton
    remove.setAttribute('aria-label', i18n.removeNameLabel(input.value.trim() || i18n.blankName))
  }

  function appendEntry(entry: Readonly<NameEntry>): void {
    const row = document.createElement('li')
    row.className = 'input-row'
    const input = document.createElement('input')
    input.type = 'text'
    input.value = entry.name
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.className = 'secondary'
    localizeRow(input, remove, text())

    input.addEventListener('input', () => {
      model.renameEntry(entry.id, input.value)
      saveNames()
      const i18n = text()
      remove.setAttribute('aria-label', i18n.removeNameLabel(entry.name.trim() || i18n.blankName))
      renderNames()
    })

    remove.addEventListener('click', () => {
      const adjacent = row.nextElementSibling ?? row.previousElementSibling
      model.removeEntry(entry.id)
      saveNames()
      row.remove()
      const i18n = text()
      renderNames(i18n.removedName(entry.name.trim() || i18n.blankName))
      const nextInput = adjacent?.querySelector('input') ?? newNames
      nextInput.focus()
    })

    row.append(input, remove)
    nameList.append(row)
  }

  model.getEntries().forEach(appendEntry)

  addForm.addEventListener('submit', (event) => {
    event.preventDefault()
    const names = newNames.value.split(',').map((name) => name.trim()).filter(Boolean)
    if (names.length === 0) {
      renderNames(text().enterName)
    } else {
      names.forEach((name) => appendEntry(model.addEntry(name)))
      saveNames()
      newNames.value = ''
      renderNames(text().addedNames(names.length))
    }
    newNames.focus()
  })

  return () => {
    const i18n = text()
    newNames.placeholder = i18n.newNamesPlaceholder
    nameList.setAttribute('aria-label', i18n.editableNamesLabel)
    for (const row of nameList.children) {
      localizeRow(row.querySelector('input')!, row.querySelector('button')!, i18n)
    }
  }
}
