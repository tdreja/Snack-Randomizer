import type { RandomizerModel } from './model'
import { donauwelle } from './cakes/donauwelle'
import { baumkuchen } from './cakes/baumkuchen'

const cakes = [donauwelle, baumkuchen]

export function setupCakeRenderer(model: RandomizerModel): (eligible: readonly { id: string }[]) => void {
  const chooser = document.querySelector<HTMLSelectElement>('#cake-select')!
  const scene = document.querySelector<SVGSVGElement>('#cake')!

  for (const cake of cakes) {
    const option = document.createElement('option')
    option.value = cake.id
    option.textContent = cake.label
    chooser.append(option)
  }

  function renderCake(eligible: readonly { id: string }[]): void {
    const cake = cakes.find(({ id }) => id === chooser.value) ?? donauwelle
    document.body.dataset.cake = cake.id
    cake.render(scene, model.getCakeLayout(eligible))
  }

  chooser.addEventListener('change', () => renderCake(model.getEligibleEntries()))
  return renderCake
}
