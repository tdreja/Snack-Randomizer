import type { CakeLayout } from '../../model'
import { renderSlices } from '../render-slices'
import front from './front.svg?inline'
import shell from './side.svg?inline'
import './theme.css'

export const moleCake = {
  id: 'mole-cake',
  labelKey: 'moleCake',
  render(scene: SVGSVGElement, layout: CakeLayout, frameColumns: number): void {
    renderSlices(scene, layout, { front, shell }, frameColumns)
  },
}
