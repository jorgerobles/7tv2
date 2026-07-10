import { useMemo } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  characterNew,
  characterRemove,
  characterSelect,
  characterUpdate,
} from '../store'
import type { Character } from '../types/character'

interface UseCharacterReturn {
  character: Character | null;
  cast: Character[];
  currentCharacter: string | null;
  selectCharacter: (charId: string) => void;
  removeCharacter: (charId: string) => void;
  newCharacter: (payload?: Partial<Character>) => void;
  updateCharacter: (data: Character) => void;
}

export function useCharacter(id: string | null): UseCharacterReturn {
  const dispatch = useAppDispatch()
  const cast = useAppSelector((state) => state.character.cast)
  const currentCharacter = useAppSelector((state) => state.character.currentCharacter)

  const character = useMemo(() => {
    if (!id) return null
    return cast.find((c: Character) => c.id === id) || null
  }, [cast, id])

  const selectCharacter = (charId: string) => dispatch(characterSelect({ id: charId }))
  const removeCharacter = (charId: string) => dispatch(characterRemove({ id: charId }))
  const newCharacter = (payload?: Partial<Character>) => dispatch(characterNew(payload))
  const updateCharacter = (data: Character) => dispatch(characterUpdate(data))

  return { character, cast, currentCharacter, selectCharacter, removeCharacter, newCharacter, updateCharacter }
}
