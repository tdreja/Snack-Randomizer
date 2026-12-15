import type { RandomizerModel } from './model'

function nameLabel({ name }: { name: string }): string {
  return name.trim() || '(Blank name)'
}

function listItem(entry: { name: string }): HTMLLIElement {
  const item = document.createElement('li')
  item.innerText = nameLabel(entry)
  return item
}

export function setupNamesRenderer(
  model: RandomizerModel,
  focusInput: () => void,
  renderCake: (eligible: readonly { id: string }[]) => void,
): (message?: string) => void {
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
    const currentPick = model.getCurrentPick()
    const canClear = eligible.length === 0 && currentPick !== undefined
    toPickList.replaceChildren(...eligible.map(listItem))
    pickedList.replaceChildren(...picked.map(listItem))
    toPickEmpty.hidden = eligible.length > 0
    pickedEmpty.hidden = picked.length > 0
    drawButton.disabled = eligible.length === 0 && !canClear
    drawButton.textContent = canClear ? 'Clear last pick' : 'Draw a name'
    resetButton.disabled = picked.length === 0 && model.getServedSliceCount() === 0
    renderCake(eligible)

    const summary = eligible.length > 0
      ? `${eligible.length} ${eligible.length === 1 ? 'name' : 'names'} left to pick.`
      : picked.length > 0
        ? 'No names left to pick. Add names or reset the picker.'
        : 'Add at least one name to start.'
    const announcement = currentPick ? nameLabel(currentPick.entry) : [message, summary].filter(Boolean).join(' ')
    status.toggleAttribute('data-picked', currentPick !== undefined)
    if (status.innerText !== announcement) status.innerText = announcement
  }

  drawButton.addEventListener('click', () => {
    model.draw()
    renderNames()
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
