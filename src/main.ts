import './style.css'

interface NameEntry {
  readonly id: string
  name: string
}

const entries = new Map<string, NameEntry>()
const pickedIds = new Set<string>()

const drawButton = document.querySelector<HTMLButtonElement>('#draw')!
const resetButton = document.querySelector<HTMLButtonElement>('#reset')!
const status = document.querySelector<HTMLParagraphElement>('#status')!
const toPickList = document.querySelector<HTMLUListElement>('#to-pick')!
const pickedList = document.querySelector<HTMLOListElement>('#picked')!
const toPickEmpty = document.querySelector<HTMLParagraphElement>('#to-pick-empty')!
const pickedEmpty = document.querySelector<HTMLParagraphElement>('#picked-empty')!
const nameList = document.querySelector<HTMLUListElement>('#names')!
const addForm = document.querySelector<HTMLFormElement>('#add-names')!
const newNames = document.querySelector<HTMLInputElement>('#new-names')!

function createId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()

  // Keep the standalone page working where randomUUID requires a secure context.
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function eligibleEntries(): NameEntry[] {
  return Array.from(entries.values()).filter((entry) => entry.name.trim() && !pickedIds.has(entry.id))
}

function listItem(entry: NameEntry): HTMLLIElement {
  const item = document.createElement('li')
  item.innerText = entry.name.trim() || '(Blank name)'
  return item
}

function renderRound(message?: string): void {
  const eligible = eligibleEntries()
  toPickList.replaceChildren(...eligible.map(listItem))
  pickedList.replaceChildren(...Array.from(pickedIds, (id) => listItem(entries.get(id)!)))
  toPickEmpty.hidden = eligible.length > 0
  pickedEmpty.hidden = pickedIds.size > 0
  drawButton.disabled = eligible.length === 0
  resetButton.disabled = pickedIds.size === 0

  const summary = eligible.length > 0
    ? `${eligible.length} ${eligible.length === 1 ? 'name' : 'names'} left to pick.`
    : pickedIds.size > 0
      ? 'No names left to pick. Add names or reset the picker.'
      : 'Add at least one name to start.'
  const announcement = message ? `${message} ${summary}` : summary
  if (status.innerText !== announcement) status.innerText = announcement
}

function addEntry(name: string): void {
  const entry: NameEntry = { id: createId(), name }
  entries.set(entry.id, entry)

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
    entry.name = input.value
    remove.setAttribute('aria-label', `Remove ${entry.name.trim() || 'blank name'}`)
    renderRound()
  })

  remove.addEventListener('click', () => {
    const adjacent = row.nextElementSibling ?? row.previousElementSibling
    entries.delete(entry.id)
    pickedIds.delete(entry.id)
    row.remove()
    renderRound(`Removed ${entry.name.trim() || 'blank name'}.`)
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
    renderRound('Enter a name before adding.')
  } else {
    names.forEach(addEntry)
    newNames.value = ''
    renderRound(`Added ${names.length} ${names.length === 1 ? 'name' : 'names'}.`)
  }
  newNames.focus()
})

drawButton.addEventListener('click', () => {
  const eligible = eligibleEntries()
  if (eligible.length === 0) return

  const entry = eligible[Math.floor(Math.random() * eligible.length)]
  pickedIds.add(entry.id)
  renderRound(`Picked ${entry.name.trim()}.`)
  if (drawButton.disabled) resetButton.focus()
})

resetButton.addEventListener('click', () => {
  pickedIds.clear()
  renderRound('Picker reset.')
  if (drawButton.disabled) newNames.focus()
  else drawButton.focus()
})
