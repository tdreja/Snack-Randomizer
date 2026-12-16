import { currentLanguage, type Language } from './language'

export interface I18N {
  switchLanguageLabel: string
  switchToThisLanguage: string
  title: string
  randomizerHeading: string
  snackLabel: string
  strawberryRoll: string
  lemonCake: string
  cheesecake: string
  moleCake: string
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
  muteButton: string
  muteNameLabel: (name: string) => string
  unmuteButton: string
  unmuteNameLabel: (name: string) => string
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
  noEligibleNames: string
  noNames: string
  pickerReset: string
}

export const English: I18N = {
  switchLanguageLabel: 'Switch language to English',
  switchToThisLanguage: 'to English',
  title: 'Snack Randomizer',
  randomizerHeading: 'Random picker',
  snackLabel: 'Snack type',
  strawberryRoll: 'Strawberry roll',
  lemonCake: 'Lemon cake',
  cheesecake: 'Cheesecake',
  moleCake: 'Mole cake',
  drawButton: 'Randomize',
  clearLastPickButton: 'Complete',
  resetButton: 'Reset round',
  toPickHeading: 'Waiting',
  toPickEmpty: 'No names to pick.',
  pickedHeading: 'Already selected',
  pickedEmpty: 'No names picked yet.',
  namesHeading: 'Names',
  editableNamesLabel: 'Editable names',
  editNameLabel: 'Edit name',
  blankName: 'blank name',
  blankPick: '(Blank name)',
  muteButton: 'Mute',
  muteNameLabel: (name) => `Mute ${name}`,
  unmuteButton: 'Unmute',
  unmuteNameLabel: (name) => `Unmute ${name}`,
  removeButton: 'Delete',
  removeNameLabel: (name) => `Delete ${name}`,
  removedName: (name) => `Removed ${name}.`,
  addNamesLabel: 'Add names',
  addNamesHelp: 'Separate multiple names with commas.',
  newNamesPlaceholder: 'Input names',
  addButton: 'Add',
  enterName: 'Enter a name before adding.',
  addedNames: (count) => `Added ${count} ${count === 1 ? 'name' : 'names'}.`,
  namesLeft: (count) => `${count} ${count === 1 ? 'name' : 'names'} left to pick.`,
  roundFinished: 'No names left to pick. Add names or reset the picker.',
  noEligibleNames: 'No names eligible to pick.',
  noNames: 'No names yet',
  pickerReset: 'Picker reset.',
}

export const German: I18N = {
  switchLanguageLabel: 'Sprache auf Deutsch umstellen',
  switchToThisLanguage: 'auf Deutsch',
  title: 'Snack Randomizer',
  randomizerHeading: 'Zufallsgenerator',
  snackLabel: 'Snack Art',
  strawberryRoll: 'Erdbeerrolle',
  lemonCake: 'Zitronenkuchen',
  cheesecake: 'Käsekuchen',
  moleCake: 'Maulwurfkuchen',
  drawButton: 'Nächster',
  clearLastPickButton: 'Fertig',
  resetButton: 'Zurücksetzen',
  toPickHeading: 'Warteliste',
  toPickEmpty: 'Keine Namen auf der Warteliste.',
  pickedHeading: 'Bereits gewählt',
  pickedEmpty: 'Noch keine Namen gezogen.',
  namesHeading: 'Namen',
  editableNamesLabel: 'Bearbeitbare Namen',
  editNameLabel: 'Namen bearbeiten',
  blankName: 'leerer Name',
  blankPick: '(Leerer Name)',
  muteButton: 'Aussetzen',
  muteNameLabel: (name) => `${name} aussetzen`,
  unmuteButton: 'Aktivieren',
  unmuteNameLabel: (name) => `${name} aktivieren`,
  removeButton: 'Löschen',
  removeNameLabel: (name) => `${name} löschen`,
  removedName: (name) => `${name} entfernt.`,
  addNamesLabel: 'Namen hinzufügen',
  addNamesHelp: 'Mehrere Namen durch Kommas trennen.',
  newNamesPlaceholder: 'Namen eingeben',
  addButton: 'Hinzufügen',
  enterName: 'Gib zuerst einen Namen ein.',
  addedNames: (count) => `${count} ${count === 1 ? 'Name' : 'Namen'} hinzugefügt.`,
  namesLeft: (count) => `Noch ${count} ${count === 1 ? 'Name' : 'Namen'} auf der Warteliste.`,
  roundFinished: 'Alle Namen wurden gezogen. Füge Namen hinzu oder setze die Auslosung zurück.',
  noEligibleNames: 'Keine Namen für die Auslosung verfügbar.',
  noNames: 'Noch keine Namen',
  pickerReset: 'Auslosung zurückgesetzt.',
}

export function getI18N(language: Language = currentLanguage()): I18N {
  return language === 'de' ? German : English
}
