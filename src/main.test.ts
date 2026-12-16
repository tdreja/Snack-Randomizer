// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import page from '../index.html?raw'
import baumkuchenFront from './cakes/baumkuchen/front.svg?inline'
import baumkuchenSide from './cakes/baumkuchen/side.svg?inline'
import baumkuchenTop from './cakes/baumkuchen/top.svg?inline'
import lemonCakeFront from './cakes/lemon-cake/front.svg?inline'
import lemonCakeSide from './cakes/lemon-cake/side.svg?inline'
import strawberryRollFront from './cakes/strawberry-roll/front.svg?inline'
import strawberryRollSide from './cakes/strawberry-roll/side.svg?inline'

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

function sliceFaceCounts(): number[] {
  return Array.from(document.querySelectorAll('#cake [data-entry-id]'), (slice) => slice.querySelectorAll('image').length)
}

async function loadApp(): Promise<void> {
  const parsedPage = new DOMParser().parseFromString(page, 'text/html')
  document.body.replaceChildren(parsedPage.querySelector('main')!)
  vi.resetModules()
  await import('./main')
}

beforeEach(async () => {
  localStorage.clear()
  vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB')
  await loadApp()
})

afterEach(() => {
  vi.restoreAllMocks()
  window.history.replaceState(null, '', '/')
  document.body.replaceChildren()
})

describe('Snack Randomizer', () => {
  it('imports only new names from the URL and keeps them after reload', async () => {
    localStorage.setItem('snack-randomizer:names', JSON.stringify([
      { id: 'existing', name: 'Alice', muted: true },
    ]))
    window.history.replaceState(null, '', '/?keep=1&add=alice&add=Bob%2C%20Chlo%C3%A9%3B%20Bob&add=BOB&add=%20#names')

    await loadApp()

    expect(listedNames('#to-pick')).toEqual(['Bob', 'Chloé'])
    expect(Array.from(document.querySelectorAll<HTMLInputElement>('#names input'), (input) => input.value))
      .toEqual(['Alice', 'Bob', 'Chloé'])
    expect(element('#names li').hasAttribute('data-muted')).toBe(true)
    expect(window.location.search).toBe('?keep=1')
    expect(window.location.hash).toBe('#names')

    await loadApp()

    expect(listedNames('#to-pick')).toEqual(['Bob', 'Chloé'])
  })

  it('switches languages without losing the current pick or draft and remembers the choice', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    addNames('Alice')
    const input = element<HTMLInputElement>('#new-names')
    input.value = 'Bob'
    element<HTMLButtonElement>('#draw').click()

    const switchLanguage = element<HTMLButtonElement>('#language-btn')
    const germanFlag = switchLanguage.querySelector('img')!.src
    expect(element('label[for="cake-select"]').textContent).toBe('Snack type')
    expect(switchLanguage.lang).toBe('de')
    expect(switchLanguage.querySelector('span')?.textContent).toBe('auf Deutsch')
    expect(switchLanguage.getAttribute('aria-label')).toBe('Sprache auf Deutsch umstellen')
    switchLanguage.click()

    expect(document.documentElement.lang).toBe('de')
    expect(document.title).toBe('Snack Randomizer')
    expect(element('label[for="cake-select"]').textContent).toBe('Snack Art')
    expect(element('#randomizer-heading').textContent).toBe('Zufallsgenerator')
    expect(element('#draw').textContent).toBe('Fertig')
    expect(element('#status').innerText).toBe('Alice')
    expect(listedNames('#picked')).toEqual(['Alice'])
    expect(document.querySelector('#cake .cake-lifting')).toBeNull()
    expect(input.value).toBe('Bob')
    expect(input.placeholder).toBe('Namen eingeben')
    expect(element('#names input').getAttribute('aria-label')).toBe('Namen bearbeiten')
    expect(element('#names .remove-name').getAttribute('aria-label')).toBe('Alice löschen')
    expect(switchLanguage.lang).toBe('en')
    expect(switchLanguage.querySelector('span')?.textContent).toBe('to English')
    expect(switchLanguage.querySelector('img')!.src).not.toBe(germanFlag)

    await loadApp()

    expect(document.documentElement.lang).toBe('de')
    expect(element('#status').innerText).toBe('Noch 1 Name auf der Warteliste.')
    element<HTMLButtonElement>('#language-btn').click()
    expect(document.documentElement.lang).toBe('en')
    expect(element('#status').innerText).toBe('1 name left to pick.')
  })

  it('uses the browser language when there is no supported saved preference', async () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('de-AT')
    localStorage.setItem('snack-randomizer:language', 'fr')
    await loadApp()
    expect(document.documentElement.lang).toBe('de')

    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('fr-FR')
    await loadApp()
    expect(document.documentElement.lang).toBe('en')
  })

  it('starts empty and rejects submissions without any names', () => {
    expect(element<HTMLButtonElement>('#draw').disabled).toBe(true)
    expect(element('#draw').hidden).toBe(false)
    expect(element<HTMLButtonElement>('#reset').disabled).toBe(true)
    expect(element('#to-pick-empty').hidden).toBe(false)
    expect(element('#picked-empty').hidden).toBe(false)

    addNames(' , , ')

    expect(listedNames('#to-pick')).toEqual([])
    expect(element('#status').innerText).toBe('Enter a name before adding. No names yet')
    expect(document.activeElement).toBe(element('#new-names'))
  })

  it('replays the lift with new artwork when switching cake styles during a pick', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    addNames('Alice, Bob')
    expect(document.querySelector('#cake .cake-lifting')).toBeNull()
    element<HTMLButtonElement>('#draw').click()
    expect(document.querySelector('#cake .cake-lifting .cake-slice-hovering')).not.toBeNull()

    const chooser = element<HTMLSelectElement>('#cake-select')
    chooser.value = 'baumkuchen'
    chooser.dispatchEvent(new Event('change'))

    expect(chooser.selectedOptions[0].textContent).toBe('Baumkuchen')
    expect(document.body.dataset.cake).toBe('baumkuchen')
    expect(listedNames('#to-pick')).toEqual(['Alice'])
    expect(listedNames('#picked')).toEqual(['Bob'])
    expect(sliceFaceCounts()).toEqual([3, 3])
    expect(Array.from(document.querySelectorAll('.cake-lifting .cake-slice-hovering image'), (image) => image.getAttribute('href')))
      .toEqual([baumkuchenTop, baumkuchenSide, baumkuchenFront])

    chooser.value = 'donauwelle'
    chooser.dispatchEvent(new Event('change'))

    expect(document.body.dataset.cake).toBe('donauwelle')
    const liftedFront = document.querySelector('.cake-lifting .cake-slice-hovering image:last-child')!
    expect(liftedFront.getAttribute('href')).not.toBe(baumkuchenFront)
    expect(listedNames('#picked')).toEqual(['Bob'])
  })

  it('renders only the shell and exposed cut faces for Christstollen', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    addNames('Alice, Bob')

    const chooser = element<HTMLSelectElement>('#cake-select')
    chooser.value = 'christstollen'
    chooser.dispatchEvent(new Event('change'))

    expect(chooser.selectedOptions[0].textContent).toBe('Christstollen')
    expect(document.body.dataset.cake).toBe('christstollen')
    expect(sliceFaceCounts()).toEqual([1, 2])

    element<HTMLButtonElement>('#draw').click()

    expect(sliceFaceCounts()).toEqual([2, 2])
    expect(document.querySelectorAll('#cake .cake-slice-hovering image')).toHaveLength(2)
  })

  it('localizes Strawberry roll and shows the swirl on exposed and lifted slices', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    addNames('Alice, Bob')

    const chooser = element<HTMLSelectElement>('#cake-select')
    chooser.value = 'strawberry-roll'
    chooser.dispatchEvent(new Event('change'))

    expect(chooser.selectedOptions[0].textContent).toBe('Strawberry roll')
    expect(document.body.dataset.cake).toBe('strawberry-roll')
    expect(sliceFaceCounts()).toEqual([1, 2])
    expect(document.querySelector('#cake [data-entry-id]:last-child image:last-child')?.getAttribute('href'))
      .toBe(strawberryRollFront)

    element<HTMLButtonElement>('#draw').click()
    expect(Array.from(document.querySelectorAll('#cake .cake-slice-hovering image'), (image) => image.getAttribute('href')))
      .toEqual([strawberryRollSide, strawberryRollFront])

    element<HTMLButtonElement>('#language-btn').click()
    expect(chooser.selectedOptions[0].textContent).toBe('Erdbeerrolle')
    expect(chooser.value).toBe('strawberry-roll')
    expect(listedNames('#picked')).toEqual(['Bob'])

    await loadApp()
    expect(element<HTMLSelectElement>('#cake-select').selectedOptions[0].textContent).toBe('Erdbeerrolle')
    expect(document.body.dataset.cake).toBe('strawberry-roll')
  })

  it('localizes Lemon cake and renders its wrapped shell and exposed sponge', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    addNames('Alice, Bob')

    const chooser = element<HTMLSelectElement>('#cake-select')
    chooser.value = 'lemon-cake'
    chooser.dispatchEvent(new Event('change'))

    expect(chooser.selectedOptions[0].textContent).toBe('Lemon cake')
    expect(document.body.dataset.cake).toBe('lemon-cake')
    expect(sliceFaceCounts()).toEqual([1, 2])
    expect(document.querySelector('#cake [data-entry-id]:last-child image:last-child')?.getAttribute('href'))
      .toBe(lemonCakeFront)

    element<HTMLButtonElement>('#draw').click()
    expect(Array.from(document.querySelectorAll('#cake .cake-slice-hovering image'), (image) => image.getAttribute('href')))
      .toEqual([lemonCakeSide, lemonCakeFront])

    element<HTMLButtonElement>('#language-btn').click()
    expect(chooser.selectedOptions[0].textContent).toBe('Zitronenkuchen')
    expect(chooser.value).toBe('lemon-cake')
  })

  it('restores the saved cake on reload and falls back when it is unknown', async () => {
    const chooser = element<HTMLSelectElement>('#cake-select')
    chooser.value = 'baumkuchen'
    chooser.dispatchEvent(new Event('change'))

    expect(localStorage.getItem('snack-randomizer:cake')).toBe('baumkuchen')
    await loadApp()

    expect(element<HTMLSelectElement>('#cake-select').value).toBe('baumkuchen')
    expect(document.body.dataset.cake).toBe('baumkuchen')

    localStorage.setItem('snack-randomizer:cake', 'unknown-cake')
    await loadApp()

    expect(element<HTMLSelectElement>('#cake-select').value).toBe('donauwelle')
    expect(document.body.dataset.cake).toBe('donauwelle')
  })

  it('restores names, language, and snack saved before the project rename', async () => {
    localStorage.setItem('cake-randomizer:names', JSON.stringify([{ id: 'alice', name: 'Alice' }]))
    localStorage.setItem('cake-randomizer:language', 'de')
    localStorage.setItem('cake-randomizer:cake', 'tiramisu')

    await loadApp()

    expect(listedNames('#to-pick')).toEqual(['Alice'])
    expect(document.documentElement.lang).toBe('de')
    expect(element<HTMLSelectElement>('#cake-select').value).toBe('tiramisu')

    element<HTMLButtonElement>('#names .remove-name').click()
    await loadApp()

    expect(listedNames('#to-pick')).toEqual([])
  })

  it('leaves crumbs as slices are served and restores the cake on reset', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    const draw = element<HTMLButtonElement>('#draw')
    const reset = element<HTMLButtonElement>('#reset')
    const input = element<HTMLInputElement>('#new-names')

    addNames(' Alice, , Bob ')

    expect(listedNames('#to-pick')).toEqual(['Alice', 'Bob'])
    expect(element('#to-pick-empty').hidden).toBe(true)
    expect(element('#status').innerText).toBe('Added 2 names. 2 names left to pick.')
    expect(input.value).toBe('')
    expect(element<HTMLSelectElement>('#cake-select').selectedOptions[0].textContent).toBe('Donauwelle')
    expect(document.body.dataset.cake).toBe('donauwelle')
    expect(sliceFaceCounts()).toEqual([2, 3])
    const [aliceSlice, bobSlice] = Array.from(document.querySelectorAll('#cake [data-entry-id]'), (slice) =>
      slice.getAttribute('data-entry-id'))
    const cake = document.querySelector('#cake')!
    const plateViewBox = cake.querySelector('svg')!.getAttribute('viewBox')
    expect(cake.querySelector('.cake-plate')).not.toBeNull()
    expect(cake.querySelectorAll('.cake-crumbs')).toHaveLength(0)

    draw.click()
    expect(listedNames('#to-pick')).toEqual(['Alice'])
    expect(listedNames('#picked')).toEqual(['Bob'])
    expect(element('#picked-empty').hidden).toBe(true)
    expect(element('#status').innerText).toBe('Bob')
    expect(element('#status').hasAttribute('data-picked')).toBe(true)
    expect(sliceFaceCounts()).toEqual([3, 3])
    expect(document.querySelector('.cake-slice-hovering')?.parentElement?.getAttribute('data-entry-id')).toBe(bobSlice)
    expect(cake.querySelectorAll('.cake-crumbs')).toHaveLength(0)

    draw.click()
    expect(listedNames('#picked')).toEqual(['Bob', 'Alice'])
    expect(draw.disabled).toBe(false)
    expect(draw.hidden).toBe(false)
    expect(draw.textContent).toBe('Complete')
    expect(element('#to-pick-empty').hidden).toBe(false)
    expect(element('#status').innerText).toBe('Alice')
    expect(sliceFaceCounts()).toEqual([3])
    expect(document.querySelector('.cake-slice-hovering')?.parentElement?.getAttribute('data-entry-id')).toBe(aliceSlice)
    expect(cake.querySelectorAll('.cake-crumbs')).toHaveLength(1)

    draw.click()
    expect(draw.disabled).toBe(true)
    expect(draw.hidden).toBe(true)
    expect(reset.classList.contains('secondary')).toBe(false)
    expect(element('#status').innerText).toBe('No names left to pick. Add names or reset the picker.')
    expect(element('#status').hasAttribute('data-picked')).toBe(false)
    expect(sliceFaceCounts()).toEqual([])
    expect(cake.querySelector('.cake-plate')).not.toBeNull()
    expect(cake.querySelectorAll('.cake-crumbs')).toHaveLength(2)
    expect(cake.querySelector('svg')!.getAttribute('viewBox')).toBe(plateViewBox)
    expect(listedNames('#picked')).toEqual(['Bob', 'Alice'])
    expect(document.activeElement).toBe(reset)

    reset.click()
    expect(listedNames('#to-pick')).toEqual(['Alice', 'Bob'])
    expect(listedNames('#picked')).toEqual([])
    expect(reset.disabled).toBe(true)
    expect(reset.classList.contains('secondary')).toBe(true)
    expect(draw.hidden).toBe(false)
    expect(element('#picked-empty').hidden).toBe(false)
    expect(sliceFaceCounts()).toEqual([2, 3])
    expect(cake.querySelectorAll('.cake-crumbs')).toHaveLength(0)
    expect(document.activeElement).toBe(draw)
  })

  it('serves slices from right to left regardless of the randomly picked name', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.5).mockReturnValue(0.99)
    addNames('Alice, Bob, Charlie')
    const draw = element<HTMLButtonElement>('#draw')
    const cake = document.querySelector('#cake')!
    const [alice, bob, charlie] = cake.querySelectorAll('[data-entry-id]')
    const position = (slice: Element) => slice.getAttribute('transform')!
    const column = (slice: Element) => position(slice).split(' ')[0]
    const sliceFor = (original: Element) => cake.querySelector(`[data-entry-id="${original.getAttribute('data-entry-id')}"]`)

    draw.click()

    const lifted = cake.querySelector('.cake-slice-hovering')!.parentElement!
    expect(listedNames('#picked')).toEqual(['Bob'])
    expect(lifted).toBe(sliceFor(bob))
    expect(position(lifted)).not.toBe(position(charlie))
    expect(column(lifted)).toBe(column(charlie))
    expect(position(sliceFor(alice)!)).toBe(position(alice))
    expect(position(sliceFor(charlie)!)).toBe(position(bob))

    draw.click()

    expect(sliceFor(bob)).toBeNull()
    expect(listedNames('#picked')).toEqual(['Bob', 'Charlie'])
    expect(cake.querySelectorAll('.cake-crumbs')).toHaveLength(1)
    expect(column(cake.querySelector('.cake-slice-hovering')!.parentElement!)).toBe(column(bob))

    draw.click()

    expect(listedNames('#picked')).toEqual(['Bob', 'Charlie', 'Alice'])
    expect(column(cake.querySelector('.cake-slice-hovering')!.parentElement!)).toBe(column(alice))
  })

  it('previews the next cake with its actual slices until it moves to the main display', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.99).mockReturnValue(0)
    const preview = element<HTMLDivElement>('#cake-preview')
    expect(preview.hidden).toBe(true)

    addNames(Array.from({ length: 9 }, (_, index) => `Name ${index + 1}`).join(', '))
    const draw = element<HTMLButtonElement>('#draw')
    const display = document.querySelector('#cake')!

    expect(preview.hidden).toBe(false)
    expect(preview.querySelectorAll('[data-entry-id]')).toHaveLength(3)
    const chooser = element<HTMLSelectElement>('#cake-select')
    chooser.value = 'baumkuchen'
    chooser.dispatchEvent(new Event('change'))
    expect(preview.querySelector('image')?.getAttribute('href')).toBe(baumkuchenTop)
    expect(display.children).toHaveLength(1)
    expect(sliceFaceCounts()).toHaveLength(6)

    draw.click()
    expect(listedNames('#picked')).toEqual(['Name 9'])
    expect(display.querySelector('.cake-slice-hovering')).not.toBeNull()

    for (let pick = 2; pick <= 6; pick++) {
      draw.click()
      expect(display.children).toHaveLength(1)
      expect(sliceFaceCounts()).toHaveLength(7 - pick)
      expect(display.querySelectorAll('.cake-crumbs')).toHaveLength(pick - 1)
      expect(preview.hidden).toBe(false)
      expect(preview.querySelectorAll('[data-entry-id]')).toHaveLength(3)
    }

    draw.click()
    expect(preview.hidden).toBe(true)
    expect(display.children).toHaveLength(1)
    expect(sliceFaceCounts()).toEqual([2, 3, 3])
    expect(display.querySelector('.cake-lifting .cake-slice-hovering')).not.toBeNull()
    expect(display.querySelector('.cake-crumbs')).toBeNull()

    element<HTMLButtonElement>('#reset').click()
    expect(preview.hidden).toBe(false)
    expect(display.children).toHaveLength(1)
    expect(sliceFaceCounts()).toHaveLength(6)
    expect(display.querySelector('.cake-crumbs')).toBeNull()

    addNames('Name 10')
    expect(preview.querySelectorAll('[data-entry-id]')).toHaveLength(4)
  })

  it('updates eligibility when a name is edited and removes it when requested', () => {
    addNames('Alice')
    const edit = element<HTMLInputElement>('#names input')
    const remove = element<HTMLButtonElement>('#names .remove-name')

    edit.value = '  '
    edit.dispatchEvent(new Event('input'))
    expect(listedNames('#to-pick')).toEqual([])
    expect(element<HTMLButtonElement>('#draw').disabled).toBe(true)

    edit.value = ' Charlie '
    edit.dispatchEvent(new Event('input'))
    expect(listedNames('#to-pick')).toEqual(['Charlie'])
    expect(remove.getAttribute('aria-label')).toBe('Delete Charlie')

    remove.click()
    expect(document.querySelector('#names li')).toBeNull()
    expect(listedNames('#to-pick')).toEqual([])
    expect(element('#status').innerText).toBe('Removed Charlie. No names yet')
    expect(document.activeElement).toBe(element('#new-names'))
  })

  it('keeps muted names editable and excluded across round resets and reloads', async () => {
    addNames('Alice, Alice')
    const firstMute = element<HTMLButtonElement>('#names li:first-child .mute-name')
    const secondMute = element<HTMLButtonElement>('#names li:last-child .mute-name')
    const input = element<HTMLInputElement>('#names li:first-child input')
    const draw = element<HTMLButtonElement>('#draw')

    expect(firstMute.querySelector('.mute-icon.mute-action')?.textContent).toBe('⏸')
    expect(firstMute.querySelector('.mute-label')?.textContent).toBe('Mute')
    firstMute.click()
    expect(input.value).toBe('Alice')
    expect(firstMute.querySelector('.mute-icon.unmute-action')?.textContent).toBe('▶')
    expect(firstMute.querySelector('.unmute-label')?.textContent).toBe('Unmute')
    expect(firstMute.getAttribute('aria-label')).toBe('Unmute Alice')
    expect(listedNames('#to-pick')).toEqual(['Alice'])
    expect(sliceFaceCounts()).toHaveLength(1)

    input.value = 'Dana'
    input.dispatchEvent(new Event('input'))
    expect(firstMute.getAttribute('aria-label')).toBe('Unmute Dana')
    secondMute.click()
    expect(draw.disabled).toBe(true)
    expect(element('#status').innerText).toBe('No names eligible to pick.')
    expect(sliceFaceCounts()).toHaveLength(0)

    secondMute.click()
    draw.click()
    expect(listedNames('#picked')).toEqual(['Alice'])
    element<HTMLButtonElement>('#reset').click()
    expect(listedNames('#to-pick')).toEqual(['Alice'])

    await loadApp()

    expect(element<HTMLInputElement>('#names li:first-child input').value).toBe('Dana')
    expect(listedNames('#to-pick')).toEqual(['Alice'])
    const restoredMute = element<HTMLButtonElement>('#names li:first-child .mute-name')
    expect(restoredMute.getAttribute('aria-label')).toBe('Unmute Dana')
    element<HTMLButtonElement>('#language-btn').click()
    expect(restoredMute.querySelector('.unmute-label')?.textContent).toBe('Aktivieren')
    expect(restoredMute.getAttribute('aria-label')).toBe('Dana aktivieren')
    restoredMute.click()
    expect(restoredMute.querySelector('.mute-label')?.textContent).toBe('Aussetzen')
    expect(listedNames('#to-pick')).toEqual(['Dana', 'Alice'])
  })

  it('rebuilds the remaining cake when muting mid-round and keeps picked names', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    addNames('Alice, Bob, Charlie')
    const draw = element<HTMLButtonElement>('#draw')
    draw.click()
    const getViewBox = () => element('#cake svg').getAttribute('viewBox')
    const previousViewBox = getViewBox()

    element<HTMLButtonElement>('#names li:first-child .mute-name').click()
    element<HTMLButtonElement>('#names li:nth-child(2) .mute-name').click()

    expect(getViewBox()).not.toBe(previousViewBox)
    expect(sliceFaceCounts()).toHaveLength(2)
    expect(listedNames('#to-pick')).toEqual(['Charlie'])
    expect(listedNames('#picked')).toEqual(['Alice'])
    expect(element('#status').innerText).toBe('Alice')

    draw.click()
    expect(listedNames('#picked')).toEqual(['Alice', 'Charlie'])
    expect(listedNames('#to-pick')).toEqual([])
  })

  it('restores edited names and their IDs without restoring the previous round', async () => {
    const storageKey = 'snack-randomizer:names'
    const sliceIds = () => Array.from(document.querySelectorAll('#cake [data-entry-id]'),
      (slice) => slice.getAttribute('data-entry-id'))
    addNames('Alice, Alice, Bob, Charlie')
    const [firstAliceId, secondAliceId, bobId] = sliceIds()
    expect(firstAliceId).not.toBe(secondAliceId)

    const edit = element<HTMLInputElement>('#names li:nth-child(3) input')
    edit.value = 'Dana'
    edit.dispatchEvent(new Event('input'))
    element<HTMLButtonElement>('#names li:last-child .remove-name').click()

    const savedNames = localStorage.getItem(storageKey)!
    expect(JSON.parse(savedNames)).toEqual([
      { id: firstAliceId, name: 'Alice' },
      { id: secondAliceId, name: 'Alice' },
      { id: bobId, name: 'Dana' },
    ])

    element<HTMLButtonElement>('#draw').click()
    element<HTMLButtonElement>('#reset').click()
    element<HTMLButtonElement>('#draw').click()
    expect(listedNames('#picked')).toHaveLength(1)
    expect(localStorage.getItem(storageKey)).toBe(savedNames)

    await loadApp()

    expect(Array.from(document.querySelectorAll<HTMLInputElement>('#names input'), (input) => input.value))
      .toEqual(['Alice', 'Alice', 'Dana'])
    expect(listedNames('#to-pick')).toEqual(['Alice', 'Alice', 'Dana'])
    expect(listedNames('#picked')).toEqual([])
    expect(sliceIds()).toEqual([firstAliceId, secondAliceId, bobId])
  })
})
