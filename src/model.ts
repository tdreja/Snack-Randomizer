export interface NameEntry {
  readonly id: string
  name: string
  muted?: boolean
}

interface CurrentPick {
  entry: Readonly<NameEntry>
  sliceIndex: number
}

export interface CakeLayout {
  plateColumns: number
  resting: { id: string; slot: number }[]
  served: number[]
  lifted?: CurrentPick
}

const minSlicesPerCake = 3
const maxSlicesPerCake = 10

function getPlateColumns(remaining: number): number {
  // When another cake is needed, leave at least three slices for it.
  return remaining <= maxSlicesPerCake
    ? remaining
    : Math.min(maxSlicesPerCake, remaining - minSlicesPerCake)
}

function createId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()

  // Keep the standalone page working where randomUUID requires a secure context.
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export class RandomizerModel {
  private readonly entries = new Map<string, NameEntry>()
  private readonly pickedIds = new Set<string>()
  private roundSlots?: Map<string, number>
  private currentPick?: { id: string; sliceIndex: number }
  private readonly servedSlots: number[] = []

  constructor(entries: readonly Readonly<NameEntry>[] = []) {
    for (const entry of entries) this.entries.set(entry.id, { ...entry })
  }

  getEntries(): Readonly<NameEntry>[] {
    return Array.from(this.entries.values())
  }

  addEntry(name: string): Readonly<NameEntry> {
    const entry = { id: createId(), name }
    this.entries.set(entry.id, entry)
    this.reserveSlice(entry)
    return entry
  }

  renameEntry(id: string, name: string): void {
    const entry = this.entries.get(id)
    if (!entry) return

    entry.name = name
    this.reserveSlice(entry)
  }

  setMuted(id: string, muted: boolean): void {
    const entry = this.entries.get(id)
    if (!entry || Boolean(entry.muted) === muted) return

    if (muted) entry.muted = true
    else delete entry.muted

    this.rebuildRemainingSlots()
  }

  private rebuildRemainingSlots(): void {
    if (!this.roundSlots) return

    const sliceIds = this.getEligibleEntries().map(({ id }) => id)
    const currentPick = this.currentPick
    if (currentPick) {
      currentPick.sliceIndex = getPlateColumns(sliceIds.length + 1) - 1
      sliceIds.splice(currentPick.sliceIndex, 0, currentPick.id)
    }

    this.roundSlots = new Map(sliceIds.map((id, index) => [id, index]))
    this.servedSlots.length = 0
  }

  private reserveSlice(entry: NameEntry): void {
    const slots = this.roundSlots
    if (slots && !entry.muted && entry.name.trim() && !this.pickedIds.has(entry.id) && !slots.has(entry.id)) {
      slots.set(entry.id, slots.size)
    }
  }

  removeEntry(id: string): void {
    this.entries.delete(id)
    this.pickedIds.delete(id)
    if (this.currentPick?.id === id) this.serveCurrentSlice()
  }

  getEligibleEntries(): Readonly<NameEntry>[] {
    return Array.from(this.entries.values()).filter((entry) =>
      !entry.muted && entry.name.trim() && !this.pickedIds.has(entry.id))
  }

  getPickedEntries(): Readonly<NameEntry>[] {
    return Array.from(this.pickedIds, (id) => this.entries.get(id)!)
  }

  getCurrentPick(): CurrentPick | undefined {
    if (!this.currentPick) return undefined

    const { id, sliceIndex } = this.currentPick
    return { entry: this.entries.get(id)!, sliceIndex }
  }

  getServedSliceCount(): number {
    return this.servedSlots.length
  }

  getCakeLayouts(eligible: readonly { id: string }[]): CakeLayout[] {
    const totalSlots = this.roundSlots?.size ?? eligible.length
    const restingBySlot = new Map(eligible.map(({ id }, index) => [this.roundSlots?.get(id) ?? index, id]))
    const servedSlots = new Set(this.servedSlots)
    const lifted = this.getCurrentPick()
    const cakes: CakeLayout[] = []

    for (let start = 0; start < totalSlots;) {
      const plateColumns = getPlateColumns(totalSlots - start)
      const cake: CakeLayout = { plateColumns, resting: [], served: [] }

      for (let slot = 0; slot < plateColumns; slot++) {
        const roundSlot = start + slot
        const id = restingBySlot.get(roundSlot)
        if (id !== undefined) cake.resting.push({ id, slot })
        if (servedSlots.has(roundSlot)) cake.served.push(slot)
        if (lifted?.sliceIndex === roundSlot) cake.lifted = { entry: lifted.entry, sliceIndex: slot }
      }

      cakes.push(cake)
      start += plateColumns
    }
    return cakes
  }

  private serveCurrentSlice(): void {
    if (!this.currentPick) return

    this.servedSlots.push(this.currentPick.sliceIndex)
    this.currentPick = undefined
  }

  draw(): Readonly<NameEntry> | undefined {
    const eligible = this.getEligibleEntries()
    this.serveCurrentSlice()
    if (eligible.length === 0) return undefined

    const slots = this.roundSlots ??= new Map(eligible.map(({ id }, index) => [id, index]))
    const entry = eligible[Math.floor(Math.random() * eligible.length)]
    const firstCake = this.getCakeLayouts(eligible).find(({ resting }) => resting.length > 0)!
    const rightmostId = firstCake.resting.at(-1)!.id
    const sliceIndex = slots.get(rightmostId)!

    // Draw from all eligible names, but always lift the rightmost slice of the first remaining cake.
    if (entry.id !== rightmostId) {
      slots.set(rightmostId, slots.get(entry.id)!)
      slots.set(entry.id, sliceIndex)
    }
    this.pickedIds.add(entry.id)
    this.currentPick = { id: entry.id, sliceIndex }
    return entry
  }

  reset(): void {
    this.pickedIds.clear()
    this.roundSlots = undefined
    this.currentPick = undefined
    this.servedSlots.length = 0
  }
}
