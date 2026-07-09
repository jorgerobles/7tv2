import { migrate, MIGRATION_VERSION } from '../migration';

interface LegacyState {
  _persist: { version: number; rehydrated: boolean };
  cast: unknown[];
  currentCharacter: string | null;
  [key: string]: unknown;
}

interface MigratedState {
  _persist: { version: number; rehydrated: boolean };
  character: { currentCharacter: string | null; cast: unknown[] };
  [key: string]: unknown;
}

describe('migration', () => {
  it('MIGRATION_VERSION is 0', () => {
    expect(MIGRATION_VERSION).toBe(0);
  });

  it('migrates v0 flat state to nested character format', async () => {
    const legacyState: LegacyState = {
      _persist: { version: -1, rehydrated: true },
      cast: [{ id: '1', name: 'Hero', stats: {} }],
      currentCharacter: '1',
    };

    const result = await migrate(legacyState, MIGRATION_VERSION) as MigratedState;
    expect(result.character).toBeDefined();
    expect(result.character.cast).toHaveLength(1);
    expect(result.character.currentCharacter).toBe('1');
  });

  it('passes through state without cast field', async () => {
    const state = { _persist: { version: -1, rehydrated: true } };
    const result = await migrate(state, MIGRATION_VERSION);
    expect(result).toEqual(state);
  });

  it('passes through state with already-migrated format', async () => {
    const state: MigratedState = {
      _persist: { version: 0, rehydrated: true },
      character: { currentCharacter: null, cast: [] },
    };
    const result = await migrate(state, MIGRATION_VERSION) as MigratedState;
    expect(result).toEqual(state);
  });

  it('handles state with nullish currentCharacter', async () => {
    const legacyState: LegacyState = {
      _persist: { version: -1, rehydrated: true },
      cast: [{ id: '1', name: 'Hero', stats: {} }],
      currentCharacter: null,
    };

    const result = await migrate(legacyState, MIGRATION_VERSION) as MigratedState;
    expect(result.character.currentCharacter).toBeNull();
  });

  it('handles state with empty cast array', async () => {
    const legacyState: LegacyState = {
      _persist: { version: -1, rehydrated: true },
      cast: [],
      currentCharacter: null,
    };

    const result = await migrate(legacyState, MIGRATION_VERSION) as MigratedState;
    expect(result.character.cast).toEqual([]);
    expect(result.character.currentCharacter).toBeNull();
  });

  it('preserves additional top-level keys during migration', async () => {
    const legacyState: LegacyState = {
      _persist: { version: -1, rehydrated: true },
      cast: [],
      currentCharacter: null,
      someOtherKey: 'should survive',
    };

    const result = await migrate(legacyState, MIGRATION_VERSION) as MigratedState;
    expect(result.someOtherKey).toBe('should survive');
  });

  it('handles migration with undefined state', async () => {
    const result = await migrate(undefined as never, MIGRATION_VERSION);
    expect(result).toBeUndefined();
  });
});
