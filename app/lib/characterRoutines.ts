/**
 * Routines our own characters send from comment keywords and messages, so
 * analytics can say tracy / hips instead of a code. Add a line here when a new
 * one is made. Anyone can share a routine from the app, and a real person's
 * name must never reach analytics, so every other routine is `limba_user`.
 */
export interface CharacterRoutine {
  sharedBy: 'tracy' | 'amanda' | 'denise'
  routine: string
}

export const LIMBA_USER = 'limba_user'

const CHARACTER_ROUTINES: Record<string, CharacterRoutine> = {
  unSpYxE: { sharedBy: 'tracy', routine: 'morning' },
  JoX8jJ9: { sharedBy: 'tracy', routine: 'hips' },
  BkT7mQ4: { sharedBy: 'tracy', routine: 'back' },
  NnooVba: { sharedBy: 'amanda', routine: 'knees' },
  c69RHc2: { sharedBy: 'denise', routine: 'off_the_floor' },
}

export function characterRoutine(code: string): CharacterRoutine | null {
  return Object.prototype.hasOwnProperty.call(CHARACTER_ROUTINES, code) ? CHARACTER_ROUTINES[code] : null
}
