import type { RandomizerModel } from './model'

export function setupInputRenderer(
  model: RandomizerModel,
  newNames: HTMLInputElement,
  renderNames: (message?: string) => void,
): void {
  const nameList = document.querySelector<HTMLUListElement>('#names')!
  const addForm = document.querySelector<HTMLFormElement>('#add-names')!

  function addEntry(name: string): void {
    const entry = model.addEntry(name)
    const row = document.createElement('li')
    row.className = 'input-row'
    const input = document.createElement('input')
    input.type = 'text'
    input.value = name
    input.setAttribute('aria-label', 'Edit name')
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.className = 'secondary'
    remove.textContent = 'Remove'
    remove.setAttribute('aria-label', `Remove ${name}`)

    input.addEventListener('input', () => {
      model.renameEntry(entry.id, input.value)
      remove.setAttribute('aria-label', `Remove ${entry.name.trim() || 'blank name'}`)
      renderNames()
    })

    remove.addEventListener('click', () => {
      const adjacent = row.nextElementSibling ?? row.previousElementSibling
      model.removeEntry(entry.id)
      row.remove()
      renderNames(`Removed ${entry.name.trim() || 'blank name'}.`)
      const nextInput = adjacent?.querySelector('input') ?? newNames
      nextInput.focus()
    })

    row.append(input, remove)
    nameList.append(row)
  }

  addForm.addEventListener('submit', (event) => {
    event.preventDefault()
    const names = newNames.value.split(',').map((name) => name.trim()).filter(Boolean)
    if (names.length === 0) {
      renderNames('Enter a name before adding.')
    } else {
      names.forEach(addEntry)
      newNames.value = ''
      renderNames(`Added ${names.length} ${names.length === 1 ? 'name' : 'names'}.`)
    }
    newNames.focus()
  })
}
