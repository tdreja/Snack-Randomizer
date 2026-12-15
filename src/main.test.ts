// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import page from '../index.html?raw'

function element<T extends HTMLElement>(selector: string): T {
  return document.querySelector<T>(selector)!
}

function addNames(value: string): void {
  element<HTMLInputElement>('#new-names').value = value
  element<HTMLButtonElement>('#add-names button').click()
}

function listedNames(selector: string): string[] {
  return Array.from(document.querySelectorAll<HTMLLIElement>(`${selector} li`), (item) => item.innerText)
}

beforeEach(async () => {
  const parsedPage = new DOMParser().parseFromString(page, 'text/html')
  document.body.replaceChildren(parsedPage.querySelector('main')!)
  vi.resetModules()
  await import('./main')
})

afterEach(() => {
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

describe('Cake Randomizer', () => {
  it('starts empty and rejects submissions without any names', () => {
    expect(element<HTMLButtonElement>('#draw').disabled).toBe(true)
    expect(element<HTMLButtonElement>('#reset').disabled).toBe(true)
    expect(element('#to-pick-empty').hidden).toBe(false)
    expect(element('#picked-empty').hidden).toBe(false)

    addNames(' , , ')

    expect(listedNames('#to-pick')).toEqual([])
    expect(element('#status').innerText).toBe('Enter a name before adding. Add at least one name to start.')
    expect(document.activeElement).toBe(element('#new-names'))
  })

  it('adds comma-separated names, draws until exhausted, and starts a fresh round on reset', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    const draw = element<HTMLButtonElement>('#draw')
    const reset = element<HTMLButtonElement>('#reset')
    const input = element<HTMLInputElement>('#new-names')

    addNames(' Alice, , Bob ')

    expect(listedNames('#to-pick')).toEqual(['Alice', 'Bob'])
    expect(element('#to-pick-empty').hidden).toBe(true)
    expect(element('#status').innerText).toBe('Added 2 names. 2 names left to pick.')
    expect(input.value).toBe('')

    draw.click()
    expect(listedNames('#to-pick')).toEqual(['Alice'])
    expect(listedNames('#picked')).toEqual(['Bob'])
    expect(element('#picked-empty').hidden).toBe(true)
    expect(element('#status').innerText).toBe('Picked Bob. 1 name left to pick.')

    draw.click()
    expect(listedNames('#picked')).toEqual(['Bob', 'Alice'])
    expect(draw.disabled).toBe(true)
    expect(element('#to-pick-empty').hidden).toBe(false)
    expect(document.activeElement).toBe(reset)

    reset.click()
    expect(listedNames('#to-pick')).toEqual(['Alice', 'Bob'])
    expect(listedNames('#picked')).toEqual([])
    expect(reset.disabled).toBe(true)
    expect(element('#picked-empty').hidden).toBe(false)
    expect(document.activeElement).toBe(draw)
  })

  it('updates eligibility when a name is edited and removes it when requested', () => {
    addNames('Alice')
    const edit = element<HTMLInputElement>('#names input')
    const remove = element<HTMLButtonElement>('#names button')

    edit.value = '  '
    edit.dispatchEvent(new Event('input'))
    expect(listedNames('#to-pick')).toEqual([])
    expect(element<HTMLButtonElement>('#draw').disabled).toBe(true)

    edit.value = ' Charlie '
    edit.dispatchEvent(new Event('input'))
    expect(listedNames('#to-pick')).toEqual(['Charlie'])
    expect(remove.getAttribute('aria-label')).toBe('Remove Charlie')

    remove.click()
    expect(document.querySelector('#names li')).toBeNull()
    expect(listedNames('#to-pick')).toEqual([])
    expect(element('#status').innerText).toBe('Removed Charlie. Add at least one name to start.')
    expect(document.activeElement).toBe(element('#new-names'))
  })
})
