import { currentLanguage, type Language } from './language'

export interface I18N {
  switchLanguageLabel: string
  switchToThisLanguage: string
  title: string
  randomizerHeading: string
  cakeLabel: string
  drawButton: string
  clearLastPickButton: string
  resetButton: string
  toPickHeading: string
  toPickEmpty: string
  pickedHeading: string
  pickedEmpty: string
  namesHeading: string
  editableNamesLabel: string
  editNameLabel: string
  blankName: string
  blankPick: string
  removeButton: string
  removeNameLabel: (name: string) => string
  removedName: (name: string) => string
  addNamesLabel: string
  addNamesHelp: string
  newNamesPlaceholder: string
  addButton: string
  enterName: string
  addedNames: (count: number) => string
  namesLeft: (count: number) => string
  roundFinished: string
  noNames: string
  pickerReset: string
}

export const English: I18N = {
  switchLanguageLabel: 'Switch language to English',
  switchToThisLanguage: 'English',
  title: 'Random name picker',
  randomizerHeading: 'Random picker',
  cakeLabel: 'Cake',
  drawButton: 'Draw next',
  clearLastPickButton: 'Clear',
  resetButton: 'Reset picker',
  toPickHeading: 'To pick',
  toPickEmpty: 'No names to pick.',
  pickedHeading: 'Picked',
  pickedEmpty: 'No names picked yet.',
  namesHeading: 'Names',
  editableNamesLabel: 'Editable names',
  editNameLabel: 'Edit name',
  blankName: 'blank name',
  blankPick: '(Blank name)',
  removeButton: 'Remove',
  removeNameLabel: (name) => `Remove ${name}`,
  removedName: (name) => `Removed ${name}.`,
  addNamesLabel: 'Add names',
  addNamesHelp: 'Separate multiple names with commas.',
  newNamesPlaceholder: 'Alice, Bob, Charlie',
  addButton: 'Add',
  enterName: 'Enter a name before adding.',
  addedNames: (count) => `Added ${count} ${count === 1 ? 'name' : 'names'}.`,
  namesLeft: (count) => `${count} ${count === 1 ? 'name' : 'names'} left to pick.`,
  roundFinished: 'No names left to pick. Add names or reset the picker.',
  noNames: 'Add at least one name to start.',
  pickerReset: 'Picker reset.',
}

export const German: I18N = {
  switchLanguageLabel: 'Sprache auf Deutsch umstellen',
  switchToThisLanguage: 'Deutsch',
  title: 'Namen zufällig wählen',
  randomizerHeading: 'Zufallsgenerator',
  cakeLabel: 'Kuchen',
  drawButton: 'Nächster',
  clearLastPickButton: 'Leeren',
  resetButton: 'Zurücksetzen',
  toPickHeading: 'Warteliste',
  toPickEmpty: 'Keine Namen auf der Warteliste.',
  pickedHeading: 'Bereits gezogen',
  pickedEmpty: 'Noch keine Namen gezogen.',
  namesHeading: 'Namen',
  editableNamesLabel: 'Bearbeitbare Namen',
  editNameLabel: 'Namen bearbeiten',
  blankName: 'leerer Name',
  blankPick: '(Leerer Name)',
  removeButton: 'Entfernen',
  removeNameLabel: (name) => `${name} entfernen`,
  removedName: (name) => `${name} entfernt.`,
  addNamesLabel: 'Namen hinzufügen',
  addNamesHelp: 'Mehrere Namen durch Kommas trennen.',
  newNamesPlaceholder: 'Anna, Ben, Clara',
  addButton: 'Hinzufügen',
  enterName: 'Gib zuerst einen Namen ein.',
  addedNames: (count) => `${count} ${count === 1 ? 'Name' : 'Namen'} hinzugefügt.`,
  namesLeft: (count) => `Noch ${count} ${count === 1 ? 'Name' : 'Namen'} auf der Warteliste.`,
  roundFinished: 'Alle Namen wurden gezogen. Füge Namen hinzu oder setze die Auslosung zurück.',
  noNames: 'Füge mindestens einen Namen hinzu, um zu starten.',
  pickerReset: 'Auslosung zurückgesetzt.',
}

export function getI18N(language: Language = currentLanguage()): I18N {
  return language === 'de' ? German : English
}
