import characterReducer, {
  characterNew,
  characterLoad,
  characterRemove,
  characterSelect,
  characterUpdate,
  characterAppendTrait,
  castClear,
  type CharacterState,
} from '../characterSlice';

const baseCharacter = {
  id: 'test-1',
  name: 'Test Hero',
  __card: 'model',
  __theme: 'core',
  __version: '0.6.3',
  stats: { fight: 3, shoot: 2, defence: 2, mind: 2, body: 2, spirit: 2 },
};

describe('characterSlice', () => {
  const initialState: CharacterState = {
    currentCharacter: null,
    cast: [],
  };

  it('should return initial state', () => {
    const state = characterReducer(undefined, { type: 'unknown' });
    expect(state.currentCharacter).toBeNull();
    expect(state.cast).toEqual([]);
  });

  it('should handle characterNew', () => {
    const state = characterReducer(initialState, characterNew({ __card: 'model' }));
    expect(state.cast).toHaveLength(1);
    expect(state.currentCharacter).toBe(state.cast[0].id);
    expect(state.cast[0].__card).toBe('model');
  });

  it('should handle characterNew without payload', () => {
    const state = characterReducer(initialState, characterNew());
    expect(state.cast).toHaveLength(1);
  });

  it('should handle characterNew with partial payload', () => {
    const state = characterReducer(initialState, characterNew({ name: 'Predefined' }));
    expect(state.cast[0].name).toBe('Predefined');
  });

  it('should handle characterLoad', () => {
    const state = characterReducer(initialState, characterLoad(baseCharacter));
    expect(state.cast).toHaveLength(1);
    expect(state.cast[0].name).toBe('Test Hero');
    expect(state.currentCharacter).toBeNull();
  });

  it('should handle characterRemove', () => {
    const withChar = characterReducer(initialState, characterLoad(baseCharacter));
    const charId = withChar.cast[0].id;
    const state = characterReducer(withChar, characterRemove({ id: charId }));
    expect(state.cast).toHaveLength(0);
  });

  it('should handle characterSelect', () => {
    const state = characterReducer(initialState, characterSelect({ id: 'abc' }));
    expect(state.currentCharacter).toBe('abc');
  });

  it('should handle characterSelect with null', () => {
    const state = characterReducer(initialState, characterSelect({ id: null }));
    expect(state.currentCharacter).toBeNull();
  });

  it('should handle characterUpdate', () => {
    const withChar = characterReducer(initialState, characterLoad(baseCharacter));
    const charId = withChar.cast[0].id;
    const updated = { ...baseCharacter, id: charId, name: 'Updated Hero' };
    const state = characterReducer(withChar, characterUpdate(updated));
    expect(state.cast[0].name).toBe('Updated Hero');
    expect(state.cast).toHaveLength(1);
  });

  it('should handle characterAppendTrait', () => {
    const withChar = characterReducer(initialState, characterLoad(baseCharacter));
    const charId = withChar.cast[0].id;
    const state = characterReducer(
      withChar,
      characterAppendTrait({ id: charId, key: 'genres', value: 'action' }),
    );
    expect(state.cast[0].genres).toContain('action');
  });

  it('should not append trait when value is falsy', () => {
    const withChar = characterReducer(initialState, characterLoad(baseCharacter));
    const charId = withChar.cast[0].id;
    const state = characterReducer(
      withChar,
      characterAppendTrait({ id: charId, key: 'genres', value: '' }),
    );
    expect(state.cast[0].genres).toEqual([]);
  });

  it('should handle castClear', () => {
    const withChar1 = characterReducer(initialState, characterLoad(baseCharacter));
    const withChar2 = characterReducer(withChar1, characterLoad({ ...baseCharacter, name: 'Hero 2' }));
    expect(withChar2.cast).toHaveLength(2);
    const state = characterReducer(withChar2, castClear());
    expect(state.cast).toHaveLength(0);
  });

  it('should not mutate existing state', () => {
    const state1 = characterReducer(initialState, characterLoad(baseCharacter));
    const charId = state1.cast[0].id;
    characterReducer(state1, characterRemove({ id: charId }));
    expect(state1.cast).toHaveLength(1);
  });

  it('should handle removing non-existent character', () => {
    const state = characterReducer(initialState, characterRemove({ id: 'does-not-exist' }));
    expect(state.cast).toHaveLength(0);
  });

  it('should handle updating non-existent character', () => {
    const state = characterReducer(initialState, characterUpdate(baseCharacter));
    expect(state.cast).toHaveLength(0);
  });

  // --- Legacy action type strings (used by existing JS components) ---

  describe('legacy action type strings', () => {
    it('CHARACTER_NEW creates a character and sets currentCharacter', () => {
      const state = characterReducer(initialState, { type: 'CHARACTER_NEW' });
      expect(state.cast).toHaveLength(1);
      expect(state.currentCharacter).toBe(state.cast[0].id);
    });

    it('CHARACTER_NEW with payload applies overrides', () => {
      const state = characterReducer(initialState, {
        type: 'CHARACTER_NEW',
        payload: { __card: 'vehicle', name: 'Truck' },
      });
      expect(state.cast).toHaveLength(1);
      expect(state.cast[0].name).toBe('Truck');
    });

    it('CHARACTER_LOAD imports a character without selecting it', () => {
      const state = characterReducer(initialState, {
        type: 'CHARACTER_LOAD',
        payload: baseCharacter,
      });
      expect(state.cast).toHaveLength(1);
      expect(state.cast[0].name).toBe('Test Hero');
      expect(state.currentCharacter).toBeNull();
    });

    it('CHARACTER_SELECT sets currentCharacter', () => {
      const state = characterReducer(initialState, {
        type: 'CHARACTER_SELECT',
        payload: { id: 'abc-123' },
      });
      expect(state.currentCharacter).toBe('abc-123');
    });

    it('CHARACTER_REMOVE deletes a character', () => {
      const withChar = characterReducer(initialState, { type: 'CHARACTER_LOAD', payload: baseCharacter });
      const charId = withChar.cast[0].id;
      const state = characterReducer(withChar, { type: 'CHARACTER_REMOVE', payload: { id: charId } });
      expect(state.cast).toHaveLength(0);
    });

    it('CHARACTER_UPDATE modifies a character', () => {
      const withChar = characterReducer(initialState, { type: 'CHARACTER_LOAD', payload: baseCharacter });
      const charId = withChar.cast[0].id;
      const state = characterReducer(withChar, {
        type: 'CHARACTER_UPDATE',
        payload: { ...baseCharacter, id: charId, name: 'Updated via legacy' },
      });
      expect(state.cast[0].name).toBe('Updated via legacy');
    });

    it('CAST_CLEAR removes all characters', () => {
      const withChar = characterReducer(initialState, { type: 'CHARACTER_LOAD', payload: baseCharacter });
      const state = characterReducer(withChar, { type: 'CAST_CLEAR' });
      expect(state.cast).toHaveLength(0);
    });
  });
});
