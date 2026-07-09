import { createSlice, createAction, type PayloadAction, type CaseReducer } from '@reduxjs/toolkit';
import { v4 as uuid4 } from 'uuid';
import { uniqueNamesGenerator, adjectives, names } from 'unique-names-generator';
import pkg from '../../package.json';
import type { Character } from '../types/character';

function randomName(): string {
  return uniqueNamesGenerator({ dictionaries: [adjectives, names], separator: ' ' });
}

const BLANK_CACHE: Record<string, Record<string, unknown>> = {};

function getTemplateCharacterNew(cardType?: string): Record<string, unknown> {
  const t = (cardType || 'model').toLowerCase();
  if (BLANK_CACHE[t]) return { ...BLANK_CACHE[t] };
  try {
    const mod = require(`../data/${t}-blank.json`);
    BLANK_CACHE[t] = JSON.parse(JSON.stringify(mod));
    return { ...BLANK_CACHE[t] };
  } catch {
    if (!BLANK_CACHE.model) {
      const mod = require('../data/model-blank.json');
      BLANK_CACHE.model = JSON.parse(JSON.stringify(mod));
    }
    return { ...BLANK_CACHE.model };
  }
}

export interface CharacterState {
  currentCharacter: string | null;
  cast: Character[];
}

const initialState: CharacterState = {
  currentCharacter: null,
  cast: [],
};

export const INIT = createAction<unknown>('redux-localstorage/INIT');

// --- Standalone reducer handlers (used by both generated action creators and legacy types) ---

const handleCharacterNew: CaseReducer<CharacterState, PayloadAction<Partial<Character> | undefined>> = (state, action) => {
  const uid = uuid4();
  state.cast.push({
    ...getTemplateCharacterNew(action.payload?.__card),
    id: uid,
    name: randomName(),
    __version: pkg.version,
    ...(action.payload || {}),
  } as Character);
  state.currentCharacter = uid;
};

const handleCharacterLoad: CaseReducer<CharacterState, PayloadAction<Character>> = (state, action) => {
  state.cast.push({
    ...getTemplateCharacterNew(action.payload.__card),
    ...action.payload,
    id: uuid4(),
  } as Character);
};

const handleCharacterRemove: CaseReducer<CharacterState, PayloadAction<{ id: string }>> = (state, action) => {
  state.cast = state.cast.filter((item) => item.id !== action.payload.id);
};

const handleCharacterSelect: CaseReducer<CharacterState, PayloadAction<{ id: string | null }>> = (state, action) => {
  state.currentCharacter = action.payload.id;
};

const handleCharacterUpdate: CaseReducer<CharacterState, PayloadAction<Character>> = (state, action) => {
  const index = state.cast.findIndex((item) => item.id === action.payload.id);
  if (index !== -1) {
    state.cast[index] = action.payload;
  }
};

const handleCharacterAppendTrait: CaseReducer<CharacterState, PayloadAction<{ id: string; key: string; value: unknown }>> = (state, action) => {
  if (!action.payload.value) return;
  const char = state.cast.find((item) => item.id === action.payload.id);
  if (char && Array.isArray(char[action.payload.key])) {
    (char[action.payload.key] as unknown[]).push(action.payload.value);
  }
};

const handleCastClear: CaseReducer<CharacterState> = (state) => {
  state.cast = [];
};

const characterSlice = createSlice({
  name: 'character',
  initialState,
  reducers: {
    characterNew: handleCharacterNew,
    characterLoad: handleCharacterLoad,
    characterRemove: handleCharacterRemove,
    characterSelect: handleCharacterSelect,
    characterUpdate: handleCharacterUpdate,
    characterAppendTrait: handleCharacterAppendTrait,
    castClear: handleCastClear,
  },
  extraReducers: (builder) => {
    builder.addCase(INIT, () => {});
    // Legacy action type strings (used by existing JS components)
    builder.addCase('CHARACTER_NEW', handleCharacterNew as CaseReducer);
    builder.addCase('CHARACTER_LOAD', handleCharacterLoad as CaseReducer);
    builder.addCase('CHARACTER_REMOVE', handleCharacterRemove as CaseReducer);
    builder.addCase('CHARACTER_SELECT', handleCharacterSelect as CaseReducer);
    builder.addCase('CHARACTER_UPDATE', handleCharacterUpdate as CaseReducer);
    builder.addCase('CHARACTER_APPEND_TRAIT', handleCharacterAppendTrait as CaseReducer);
    builder.addCase('CAST_CLEAR', handleCastClear as CaseReducer);
  },
});

export const {
  characterNew,
  characterLoad,
  characterRemove,
  characterSelect,
  characterUpdate,
  characterAppendTrait,
  castClear,
} = characterSlice.actions;

export default characterSlice.reducer;
