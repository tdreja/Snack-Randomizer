import './style.css'
import { RandomizerModel } from './model'
import { setupNamesRenderer } from './names-renderer'
import { setupInputRenderer } from './input-renderer'
import { setupCakeRenderer } from './cake-renderer'

const model = new RandomizerModel()
const newNames = document.querySelector<HTMLInputElement>('#new-names')!
const renderCake = setupCakeRenderer(model)
const renderNames = setupNamesRenderer(model, () => newNames.focus(), renderCake)
setupInputRenderer(model, newNames, renderNames)
renderNames()
