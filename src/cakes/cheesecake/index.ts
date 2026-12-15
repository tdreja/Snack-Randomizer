import type { CakeLayout } from '../../model'
import { renderSlices } from '../render-slices'
import top from './top.svg?inline'
import side from './side.svg?inline'
import front from './front.svg?inline'
import './theme.css'

export const cheesecake = {
  id: 'cheesecake',
  labelKey: 'cheesecake',
  render(scene: SVGSVGElement, layout: CakeLayout, frameColumns: number): void {
    renderSlices(scene, layout, { top, side, front }, frameColumns)
  },
}
