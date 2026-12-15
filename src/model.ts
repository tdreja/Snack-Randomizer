interface NameEntry {
  readonly id: string
  name: string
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

  addEntry(name: string): Readonly<NameEntry> {
    const entry = { id: createId(), name }
    this.entries.set(entry.id, entry)
    return entry
  }

  renameEntry(id: string, name: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.name = name
  }

  removeEntry(id: string): void {
    this.entries.delete(id)
    this.pickedIds.delete(id)
  }

  getEligibleEntries(): Readonly<NameEntry>[] {
    return Array.from(this.entries.values()).filter((entry) => entry.name.trim() && !this.pickedIds.has(entry.id))
  }

  getPickedEntries(): Readonly<NameEntry>[] {
    return Array.from(this.pickedIds, (id) => this.entries.get(id)!)
  }

  draw(): Readonly<NameEntry> | undefined {
    const eligible = this.getEligibleEntries()
    if (eligible.length === 0) return undefined

    const entry = eligible[Math.floor(Math.random() * eligible.length)]
    this.pickedIds.add(entry.id)
    return entry
  }

  reset(): void {
    this.pickedIds.clear()
  }
}
