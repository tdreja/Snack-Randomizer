import type { RandomizerModel } from './model'
import type { I18N } from './I18N'

function nameLabel({ name }: { name: string }, i18n: I18N): string {
  return name.trim() || i18n.blankPick
}

function listItem(entry: { name: string }, i18n: I18N): HTMLLIElement {
  const item = document.createElement('li')
  item.innerText = nameLabel(entry, i18n)
  return item
}

export function setupNamesRenderer(
  model: RandomizerModel,
  focusInput: () => void,
  renderCake: (eligible: readonly { id: string }[]) => void,
  text: () => I18N,
): (message?: string) => void {
  const drawButton = document.querySelector<HTMLButtonElement>('#draw')!
  const resetButton = document.querySelector<HTMLButtonElement>('#reset')!
  const status = document.querySelector<HTMLParagraphElement>('#status')!
  const toPickList = document.querySelector<HTMLUListElement>('#to-pick')!
  const pickedList = document.querySelector<HTMLOListElement>('#picked')!
  const toPickEmpty = document.querySelector<HTMLParagraphElement>('#to-pick-empty')!
  const pickedEmpty = document.querySelector<HTMLParagraphElement>('#picked-empty')!

  function renderNames(message?: string): void {
    const i18n = text()
    const eligible = model.getEligibleEntries()
    const picked = model.getPickedEntries()
    const currentPick = model.getCurrentPick()
    const canClear = eligible.length === 0 && currentPick !== undefined
    const canReset = picked.length > 0 || model.getServedSliceCount() > 0
    const roundFinished = eligible.length === 0 && !canClear && canReset
    toPickList.replaceChildren(...eligible.map((entry) => listItem(entry, i18n)))
    pickedList.replaceChildren(...picked.map((entry) => listItem(entry, i18n)))
    toPickEmpty.hidden = eligible.length > 0
    pickedEmpty.hidden = picked.length > 0
    drawButton.disabled = eligible.length === 0 && !canClear
    drawButton.hidden = roundFinished
    drawButton.textContent = canClear ? i18n.clearLastPickButton : i18n.drawButton
    resetButton.disabled = !canReset
    resetButton.classList.toggle('secondary', !roundFinished)
    renderCake(eligible)

    const summary = eligible.length > 0
      ? i18n.namesLeft(eligible.length)
      : model.getEntries().some(({ name, muted }) => muted && name.trim())
        ? i18n.noEligibleNames
        : picked.length > 0
          ? i18n.roundFinished
          : i18n.noNames
    const announcement = currentPick ? nameLabel(currentPick.entry, i18n) : [message, summary].filter(Boolean).join(' ')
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
    renderNames(text().pickerReset)
    if (drawButton.disabled) focusInput()
    else drawButton.focus()
  })

  return renderNames
}
