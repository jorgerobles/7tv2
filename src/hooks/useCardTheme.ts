import type { Character } from '../types/character'

export function useCardTheme(character: Character | null): string {
  return (character && character.__theme) || 'core'
}
