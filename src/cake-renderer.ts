import type { RandomizerModel } from './model'
import { donauwelle } from './cakes/donauwelle'
import { baumkuchen } from './cakes/baumkuchen'

const cakes = [donauwelle, baumkuchen]
const cakeStorageKey = 'cake-randomizer:cake'

function loadCakeId(): string {
  try {
    const stored = localStorage.getItem(cakeStorageKey)
    return cakes.find(({ id }) => id === stored)?.id ?? donauwelle.id
  } catch {
    return donauwelle.id
  }
}

export function setupCakeRenderer(model: RandomizerModel): (eligible: readonly { id: string }[]) => void {
  const chooser = document.querySelector<HTMLSelectElement>('#cake-select')!
  const scene = document.querySelector<SVGSVGElement>('#cake')!

  for (const cake of cakes) {
    const option = document.createElement('option')
    option.value = cake.id
    option.textContent = cake.label
    chooser.append(option)
  }
  chooser.value = loadCakeId()

  function renderCake(eligible: readonly { id: string }[]): void {
    const cake = cakes.find(({ id }) => id === chooser.value) ?? donauwelle
    document.body.dataset.cake = cake.id
    cake.render(scene, model.getCakeLayout(eligible))
  }

  chooser.addEventListener('change', () => {
    try {
      localStorage.setItem(cakeStorageKey, chooser.value)
    } catch {
      // The selected cake still applies to the current page.
    }
    renderCake(model.getEligibleEntries())
  })
  return renderCake
}
