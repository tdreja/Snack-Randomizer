import { afterEach, describe, expect, it, vi } from 'vitest'
import { RandomizerModel } from './model'

afterEach(() => vi.restoreAllMocks())

describe('RandomizerModel', () => {
  it.each([
    { people: 0, slices: [] },
    { people: 1, slices: [1] },
    { people: 2, slices: [2] },
    { people: 3, slices: [3] },
    { people: 10, slices: [10] },
    { people: 11, slices: [8, 3] },
    { people: 12, slices: [9, 3] },
    { people: 13, slices: [10, 3] },
    { people: 21, slices: [10, 8, 3] },
  ])('splits $people people into cakes with $slices slices', ({ people, slices }) => {
    const entries = Array.from({ length: people }, (_, index) => ({ id: String(index), name: `Name ${index + 1}` }))
    const model = new RandomizerModel(entries)

    expect(model.getCakeLayouts(model.getEligibleEntries()).map(({ resting }) => resting.length)).toEqual(slices)
  })

  it('draws eligible entries by random index without repeats, even with duplicate names', () => {
    const model = new RandomizerModel()
    const first = model.addEntry('Alice')
    model.addEntry('  ')
    const second = model.addEntry('Alice')

    expect(first.id).not.toBe(second.id)
    expect(model.getEligibleEntries()).toEqual([first, second])
    vi.spyOn(Math, 'random').mockReturnValue(0.99)

    expect(model.draw()).toBe(second)
    expect(model.draw()).toBe(first)
    expect(model.draw()).toBeUndefined()
    expect(model.getPickedEntries()).toEqual([second, first])
  })

  it('resets the round while keeping only the current entries', () => {
    const model = new RandomizerModel()
    const removed = model.addEntry('Alice')
    const renamed = model.addEntry('Bob')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    model.draw()
    model.draw()

    model.removeEntry(removed.id)
    model.renameEntry(renamed.id, 'Charlie')
    expect(model.getPickedEntries()).toEqual([{ id: renamed.id, name: 'Charlie' }])
    expect(model.getEligibleEntries()).toEqual([])

    model.reset()

    expect(model.getPickedEntries()).toEqual([])
    expect(model.getEligibleEntries()).toEqual([{ id: renamed.id, name: 'Charlie' }])
    expect(model.draw()).toBe(renamed)
  })

  it('updates eligibility and cake slots when entries are muted and unmuted mid-round', () => {
    const model = new RandomizerModel([
      { id: 'alice', name: 'Alice' },
      { id: 'bob', name: 'Bob' },
      { id: 'charlie', name: 'Charlie', muted: true },
    ])
    vi.spyOn(Math, 'random').mockReturnValue(0)

    expect(model.draw()?.name).toBe('Alice')
    model.setMuted('alice', true)
    model.setMuted('bob', true)
    expect(model.getCurrentPick()?.entry.name).toBe('Alice')
    expect(model.getEligibleEntries()).toEqual([])
    expect(model.getCakeLayouts([])).toEqual([
      { plateColumns: 1, resting: [], served: [], lifted: model.getCurrentPick() },
    ])
    expect(model.getCurrentPick()?.sliceIndex).toBe(0)

    model.setMuted('charlie', false)
    expect(model.getCakeLayouts(model.getEligibleEntries())[0]).toMatchObject({
      plateColumns: 2,
      resting: [{ id: 'charlie', slot: 0 }],
      lifted: { sliceIndex: 1 },
    })
    expect(model.draw()?.name).toBe('Charlie')
    expect(model.getServedSliceCount()).toBe(1)

    model.setMuted('bob', false)
    model.setMuted('alice', false)
    model.renameEntry('alice', 'Alicia')
    expect(model.getCakeLayouts(model.getEligibleEntries())[0]).toMatchObject({
      plateColumns: 2,
      resting: [{ id: 'bob', slot: 0 }],
      served: [],
      lifted: { sliceIndex: 1 },
    })
    expect(model.draw()?.name).toBe('Bob')
    expect(model.draw()).toBeUndefined()
    expect(model.getPickedEntries().map(({ name }) => name)).toEqual(['Alicia', 'Charlie', 'Bob'])

    model.reset()
    expect(model.getEligibleEntries().map(({ name }) => name)).toEqual(['Alicia', 'Bob', 'Charlie'])
  })

  it('keeps the current pick at the right edge of the first cake after a rebuild across multiple cakes', () => {
    const entries = Array.from({ length: 12 }, (_, index) => ({ id: String(index), name: `Name ${index + 1}` }))
    const model = new RandomizerModel(entries)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const pick = model.draw()

    model.setMuted('11', true)

    const [first, second] = model.getCakeLayouts(model.getEligibleEntries())
    expect(first).toMatchObject({ plateColumns: 8, lifted: { entry: pick, sliceIndex: 7 } })
    expect(first.resting.map(({ slot }) => slot)).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(second.plateColumns).toBe(3)
    expect(second.resting.map(({ slot }) => slot)).toEqual([0, 1, 2])
  })
})
