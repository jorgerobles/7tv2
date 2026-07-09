import type { Character } from './character';

export interface RootState {
  currentCharacter: string | null;
  cast: Character[];
}

export type ReduxAction =
  | { type: 'CHARACTER_NEW'; payload?: Partial<Character> }
  | { type: 'CHARACTER_LOAD'; payload: Character }
  | { type: 'CHARACTER_REMOVE'; payload: { id: string } }
  | { type: 'CHARACTER_SELECT'; payload: { id: string | null } }
  | { type: 'CHARACTER_UPDATE'; payload: Character }
  | { type: 'CHARACTER_APPEND_TRAIT'; payload: { id: string; key: string; value: unknown } }
  | { type: 'CAST_CLEAR' };
