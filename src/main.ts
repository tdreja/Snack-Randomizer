import './style.css'
import { RandomizerModel } from './model'
import { setupNamesRenderer } from './names-renderer'
import { setupInputRenderer } from './input-renderer'

const model = new RandomizerModel()
const newNames = document.querySelector<HTMLInputElement>('#new-names')!
const renderNames = setupNamesRenderer(model, () => newNames.focus())
setupInputRenderer(model, newNames, renderNames)
