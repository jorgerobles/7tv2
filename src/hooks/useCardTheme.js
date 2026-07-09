export function useCardTheme(character) {
  return (character && character.__theme) || 'core'
}
