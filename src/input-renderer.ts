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

  function localizeRow(row: Element, i18n: I18N): void {
    const input = row.querySelector('input')!
    const mute = row.querySelector('.mute-name')!
    const remove = row.querySelector('.remove-name')!
    const name = input.value.trim() || i18n.blankName
    const muted = row.hasAttribute('data-muted')
    input.setAttribute('aria-label', i18n.editNameLabel)
    mute.querySelector('.mute-label')!.textContent = i18n.muteButton
    mute.querySelector('.unmute-label')!.textContent = i18n.unmuteButton
    mute.setAttribute('aria-label', muted ? i18n.unmuteNameLabel(name) : i18n.muteNameLabel(name))
    remove.textContent = i18n.removeButton
    remove.setAttribute('aria-label', i18n.removeNameLabel(name))
  }

  function appendEntry(entry: Readonly<NameEntry>): void {
    const row = document.createElement('li')
    row.className = 'input-row'
    row.toggleAttribute('data-muted', entry.muted === true)
    const input = document.createElement('input')
    input.type = 'text'
    input.value = entry.name
    const mute = document.createElement('button')
    mute.type = 'button'
    mute.className = 'secondary mute-name'
    mute.innerHTML = `
      <span class="mute-icon mute-action" aria-hidden="true">⏸</span>
      <span class="mute-icon unmute-action" aria-hidden="true">▶</span>
      <span class="mute-label mute-action"></span>
      <span class="unmute-label unmute-action"></span>
    `
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.className = 'secondary remove-name'
    row.append(input, mute, remove)
    localizeRow(row, text())

    input.addEventListener('input', () => {
      model.renameEntry(entry.id, input.value)
      saveNames()
      localizeRow(row, text())
      renderNames()
    })

    mute.addEventListener('click', () => {
      const muted = !entry.muted
      model.setMuted(entry.id, muted)
      row.toggleAttribute('data-muted', muted)
      saveNames()
      localizeRow(row, text())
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
      localizeRow(row, i18n)
    }
  }
}
