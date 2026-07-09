import { useMemo } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  characterNew,
  characterRemove,
  characterSelect,
  characterUpdate,
} from '../store'

export function useCharacter(id) {
  const dispatch = useAppDispatch()
  const cast = useAppSelector((state) => state.character.cast)
  const currentCharacter = useAppSelector((state) => state.character.currentCharacter)

  const character = useMemo(() => {
    if (!id) return null
    return cast.find((c) => c.id === id) || null
  }, [cast, id])

  const selectCharacter = (charId) => dispatch(characterSelect({ id: charId }))
  const removeCharacter = (charId) => dispatch(characterRemove({ id: charId }))
  const newCharacter = (payload) => dispatch(characterNew(payload))
  const updateCharacter = (data) => dispatch(characterUpdate(data))

  return { character, cast, currentCharacter, selectCharacter, removeCharacter, newCharacter, updateCharacter }
}
