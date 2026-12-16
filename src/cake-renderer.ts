import type { RandomizerModel } from './model'
import { donauwelle } from './cakes/donauwelle'
import { baumkuchen } from './cakes/baumkuchen'
import { tiramisu } from './cakes/tiramisu'
import { christstollen } from './cakes/christstollen'
import { strawberryRoll } from './cakes/strawberry-roll'
import { lemonCake } from './cakes/lemon-cake'
import { cheesecake } from './cakes/cheesecake'
import { moleCake } from './cakes/mole-cake'

const cakes = [donauwelle, baumkuchen, tiramisu, christstollen, strawberryRoll, lemonCake, cheesecake, moleCake]
const cakeStorageKey = 'snack-randomizer:cake'

function createScene(): SVGSVGElement {
  const scene = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  scene.setAttribute('focusable', 'false')
  return scene
}

function loadCakeId(): string {
  try {
    const stored = localStorage.getItem(cakeStorageKey) ?? localStorage.getItem('cake-randomizer:cake')
    return cakes.find(({ id }) => id === stored)?.id ?? donauwelle.id
  } catch {
    return donauwelle.id
  }
}

export function setupCakeRenderer(model: RandomizerModel): (eligible: readonly { id: string }[]) => void {
  const chooser = document.querySelector<HTMLSelectElement>('#cake-select')!
  const display = document.querySelector<HTMLDivElement>('#cake')!
  const preview = document.querySelector<HTMLDivElement>('#cake-preview')!

  for (const cake of cakes) {
    const option = document.createElement('option')
    option.value = cake.id
    if ('labelKey' in cake) {
      option.dataset.i18n = cake.labelKey
    } else {
      option.textContent = cake.label
    }
    chooser.append(option)
  }
  chooser.value = loadCakeId()
  let previousPickId: string | undefined

  function renderCake(eligible: readonly { id: string }[]): void {
    const cake = cakes.find(({ id }) => id === chooser.value) ?? donauwelle
    const cakeChanged = document.body.dataset.cake !== cake.id
    document.body.dataset.cake = cake.id
    const layouts = model.getCakeLayouts(eligible)
    const layout = layouts.find(({ lifted }) => lifted)
      ?? layouts.find(({ resting }) => resting.length > 0)
      ?? layouts.findLast(({ served }) => served.length > 0)
    const previewLayout = layouts.find((other) => other !== layout && other.resting.length > 0)
    if (previewLayout) {
      const scene = createScene()
      scene.setAttribute('preserveAspectRatio', 'xMinYMax meet')
      cake.render(scene, previewLayout, previewLayout.plateColumns)
      preview.replaceChildren(scene)
    } else {
      preview.replaceChildren()
    }
    preview.hidden = !previewLayout

    const pickId = layout?.lifted?.entry.id
    const animateLift = pickId !== undefined && (cakeChanged || pickId !== previousPickId)
    previousPickId = pickId
    if (!layout) {
      display.replaceChildren()
      return
    }

    const frameColumns = layouts.reduce((largest, { plateColumns }) => Math.max(largest, plateColumns), 0)
    const scene = createScene()
    if (animateLift) scene.classList.add('cake-lifting')
    cake.render(scene, layout, frameColumns)
    display.replaceChildren(scene)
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
