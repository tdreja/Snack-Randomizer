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
})
