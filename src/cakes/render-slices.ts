import type { CakeLayout } from '../model'

type SliceFaces = { front: string } & (
  { top: string; side: string } | { shell: string }
)

const svgNamespace = 'http://www.w3.org/2000/svg'
const sliceWidth = 64
const sliceRise = 12
const rowSlope = sliceRise / sliceWidth
const depthX = 60
const depthY = -32
const cakeHeight = 76
const rowY = 148
const liftHeight = 96
const padding = 8
const plateOverhang = 16
const plateDepthOverhang = 0.375
const plateDepthX = depthX * (1 + 2 * plateDepthOverhang)
const plateDepthY = depthY * (1 + 2 * plateDepthOverhang)
const plateThickness = 6
const plateFrontX = -plateOverhang - depthX * plateDepthOverhang
const plateFrontY = rowY + cakeHeight - plateOverhang * rowSlope - depthY * plateDepthOverhang

function face(source: string, width: number, height: number, transform: string): SVGImageElement {
  const image = document.createElementNS(svgNamespace, 'image')
  image.setAttribute('href', source)
  image.setAttribute('width', String(width))
  image.setAttribute('height', String(height))
  image.setAttribute('preserveAspectRatio', 'none')
  image.setAttribute('transform', transform)
  return image
}

function slice(artwork: SliceFaces, id: string, index: number, showFront: boolean, lifted = false): SVGGElement {
  const group = document.createElementNS(svgNamespace, 'g')
  const x = index * sliceWidth
  const y = rowY + index * sliceRise - (lifted ? liftHeight : 0)
  group.setAttribute('data-entry-id', id)
  group.setAttribute('transform', `translate(${x} ${y})`)

  const faces = document.createElementNS(svgNamespace, 'g')
  if (lifted) {
    faces.classList.add('cake-slice-hovering')
    faces.style.setProperty('--cake-lift-distance', `${liftHeight}px`)
  }
  if ('shell' in artwork) {
    // Both images are drawn in row-aligned coordinates so the shell extends along the row.
    const top = depthY - depthX * rowSlope
    const height = cakeHeight - top
    faces.append(face(artwork.shell, sliceWidth + depthX, height, `matrix(1 ${rowSlope} 0 1 0 ${top})`))
    if (showFront) {
      faces.append(face(artwork.front, depthX, height, `matrix(1 ${rowSlope} 0 1 ${sliceWidth} ${top + sliceRise})`))
    }
  } else {
    faces.append(
      face(artwork.top, sliceWidth, sliceWidth, `matrix(1 ${rowSlope} ${depthX / sliceWidth} ${depthY / sliceWidth} 0 0)`),
      face(artwork.side, sliceWidth, cakeHeight, `matrix(1 ${rowSlope} 0 1 0 0)`),
    )
    if (showFront) {
      faces.append(face(artwork.front, sliceWidth, cakeHeight, `matrix(${depthX / sliceWidth} ${depthY / sliceWidth} 0 1 ${sliceWidth} ${sliceRise})`))
    }
  }
  group.append(faces)
  return group
}

function path(d: string, fill: string): SVGPathElement {
  const shape = document.createElementNS(svgNamespace, 'path')
  shape.setAttribute('d', d)
  shape.setAttribute('fill', fill)
  return shape
}

function plate(width: number, rise: number): SVGGElement {
  const group = document.createElementNS(svgNamespace, 'g')
  group.classList.add('cake-plate')
  group.setAttribute('transform', `translate(${plateFrontX} ${plateFrontY})`)

  const topOutline = `l ${width} ${rise} ${plateDepthX} ${plateDepthY} ${-width} ${-rise} z`
  const rim = path(`M 0 0 ${topOutline}`, '#dcebea')
  rim.setAttribute('stroke', '#91adaa')
  rim.setAttribute('stroke-linejoin', 'round')
  const rimWidth = 7
  const rimDepth = 0.125
  const wellWidth = width - 2 * rimWidth
  const wellRise = wellWidth * rowSlope
  const wellDepthX = plateDepthX * (1 - 2 * rimDepth)
  const wellDepthY = plateDepthY * (1 - 2 * rimDepth)
  const wellX = rimWidth + plateDepthX * rimDepth
  const wellY = rimWidth * rowSlope + plateDepthY * rimDepth
  const well = path(
    `M ${wellX} ${wellY} l ${wellWidth} ${wellRise} ${wellDepthX} ${wellDepthY} ${-wellWidth} ${-wellRise} z`,
    '#f3f8f6',
  )
  group.append(
    path(`M 0 0 l ${width} ${rise} 0 ${plateThickness} ${-width} ${-rise} z`, '#a4bfbc'),
    path(`M ${width} ${rise} l ${plateDepthX} ${plateDepthY} 0 ${plateThickness} ${-plateDepthX} ${-plateDepthY} z`, '#779995'),
    rim,
    well,
  )
  return group
}

function sliceShadow(column: number): SVGGElement {
  const projection = document.createElementNS(svgNamespace, 'g')
  const x = (column + 0.5) * sliceWidth + depthX / 2 - plateFrontX
  const y = rowY + cakeHeight + (column + 0.5) * sliceRise + depthY / 2 - plateFrontY
  projection.setAttribute('transform', `matrix(1 ${rowSlope} ${depthX / sliceWidth} ${depthY / sliceWidth} ${x} ${y})`)

  const shadow = document.createElementNS(svgNamespace, 'ellipse')
  shadow.classList.add('cake-slice-shadow')
  shadow.setAttribute('rx', '33')
  shadow.setAttribute('ry', '29')
  projection.append(shadow)
  return projection
}

function crumbCluster(column: number): SVGGElement {
  const crumbs = document.createElementNS(svgNamespace, 'g')
  // Alternate the scatter slightly between adjacent portions without rerolling on each render.
  const offset = column % 2 === 0 ? 0 : 6
  const x = column * sliceWidth + depthX + offset - plateFrontX
  const y = rowY + cakeHeight - plateFrontY + column * sliceRise - 8 - offset
  crumbs.classList.add('cake-crumbs')
  crumbs.setAttribute('transform', `translate(${x} ${y})`)
  crumbs.append(
    path('M -8 2 l 4 -3 4 2 -1 4 -5 1 z M 9 -3 l 3 -2 4 2 -1 3 -4 1 z M 17 7 l 3 -1 3 2 -2 3 -3 -1 z', '#c89255'),
    path('M 2 7 l 3 -2 4 1 1 3 -4 2 -3 -1 z M -4 -5 l 3 -2 3 2 -1 3 -3 -1 z', '#704436'),
  )
  return crumbs
}

export function renderSlices(
  scene: SVGSVGElement,
  { plateColumns, resting, served, lifted }: CakeLayout,
  faces: SliceFaces,
  frameColumns: number,
): void {
  const restingSlots = new Set(resting.map(({ slot }) => slot))
  const slices = resting.map(({ id, slot }) => slice(faces, id, slot, !restingSlots.has(slot + 1)))
  if (lifted) slices.push(slice(faces, lifted.entry.id, lifted.sliceIndex, true, true))

  const plateWidth = plateColumns * sliceWidth + 2 * plateOverhang
  const plateRise = plateWidth * rowSlope
  const tray = plate(plateWidth, plateRise)
  if (lifted) tray.append(sliceShadow(lifted.sliceIndex))
  for (const slot of served) tray.append(crumbCluster(slot))

  // Use the same horizontal scale for every cake, and center the shorter ones.
  const extraWidth = (frameColumns - plateColumns) * sliceWidth
  const width = plateWidth + extraWidth + plateDepthX + 2 * padding
  const height = plateFrontY + plateRise + plateThickness + padding
  scene.setAttribute('viewBox', `${plateFrontX - padding - extraWidth / 2} 0 ${width} ${height}`)
  scene.replaceChildren(tray, ...slices)
}
