import type { CakeLayout } from '../../model'
import { renderSlices } from '../render-slices'
import front from './front.svg?inline'
import shell from './side.svg?inline'
import './theme.css'

export const strawberryRoll = {
  id: 'strawberry-roll',
  labelKey: 'strawberryRoll',
  render(scene: SVGSVGElement, layout: CakeLayout, frameColumns: number): void {
    renderSlices(scene, layout, { front, shell }, frameColumns)
  },
}
