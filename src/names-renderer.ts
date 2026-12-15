import type { RandomizerModel } from './model'

function listItem({ name }: { name: string }): HTMLLIElement {
  const item = document.createElement('li')
  item.innerText = name.trim() || '(Blank name)'
  return item
}

export function setupNamesRenderer(model: RandomizerModel, focusInput: () => void): (message?: string) => void {
  const drawButton = document.querySelector<HTMLButtonElement>('#draw')!
  const resetButton = document.querySelector<HTMLButtonElement>('#reset')!
  const status = document.querySelector<HTMLParagraphElement>('#status')!
  const toPickList = document.querySelector<HTMLUListElement>('#to-pick')!
  const pickedList = document.querySelector<HTMLOListElement>('#picked')!
  const toPickEmpty = document.querySelector<HTMLParagraphElement>('#to-pick-empty')!
  const pickedEmpty = document.querySelector<HTMLParagraphElement>('#picked-empty')!

  function renderNames(message?: string): void {
    const eligible = model.getEligibleEntries()
    const picked = model.getPickedEntries()
    toPickList.replaceChildren(...eligible.map(listItem))
    pickedList.replaceChildren(...picked.map(listItem))
    toPickEmpty.hidden = eligible.length > 0
    pickedEmpty.hidden = picked.length > 0
    drawButton.disabled = eligible.length === 0
    resetButton.disabled = picked.length === 0

    const summary = eligible.length > 0
      ? `${eligible.length} ${eligible.length === 1 ? 'name' : 'names'} left to pick.`
      : picked.length > 0
        ? 'No names left to pick. Add names or reset the picker.'
        : 'Add at least one name to start.'
    const announcement = message ? `${message} ${summary}` : summary
    if (status.innerText !== announcement) status.innerText = announcement
  }

  drawButton.addEventListener('click', () => {
    const entry = model.draw()
    if (!entry) return

    renderNames(`Picked ${entry.name.trim()}.`)
    if (drawButton.disabled) resetButton.focus()
  })

  resetButton.addEventListener('click', () => {
    model.reset()
    renderNames('Picker reset.')
    if (drawButton.disabled) focusInput()
    else drawButton.focus()
  })

  return renderNames
}
