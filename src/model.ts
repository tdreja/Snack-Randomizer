export interface NameEntry {
  readonly id: string
  name: string
}

interface CurrentPick {
  entry: Readonly<NameEntry>
  sliceIndex: number
}

export interface CakeLayout {
  plateColumns: number
  resting: { id: string; slot: number }[]
  served: readonly number[]
  lifted?: CurrentPick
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
    for (const { id, name } of entries) this.entries.set(id, { id, name })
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

  private reserveSlice(entry: NameEntry): void {
    const slots = this.roundSlots
    if (slots && entry.name.trim() && !slots.has(entry.id)) slots.set(entry.id, slots.size)
  }

  removeEntry(id: string): void {
    this.entries.delete(id)
    this.pickedIds.delete(id)
    if (this.currentPick?.id === id) this.serveCurrentSlice()
  }

  getEligibleEntries(): Readonly<NameEntry>[] {
    return Array.from(this.entries.values()).filter((entry) => entry.name.trim() && !this.pickedIds.has(entry.id))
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

  getCakeLayout(eligible: readonly { id: string }[]): CakeLayout {
    const resting = eligible.map(({ id }, index) => ({ id, slot: this.roundSlots?.get(id) ?? index }))
    resting.sort((a, b) => a.slot - b.slot)
    return {
      plateColumns: this.roundSlots?.size ?? eligible.length,
      resting,
      served: this.servedSlots,
      lifted: this.getCurrentPick(),
    }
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
    const rightmost = eligible.reduce((right, candidate) =>
      slots.get(candidate.id)! > slots.get(right.id)! ? candidate : right)
    const sliceIndex = slots.get(rightmost.id)!

    // Keep every other piece resting where it is while serving the rightmost one.
    if (entry !== rightmost) {
      slots.set(rightmost.id, slots.get(entry.id)!)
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
