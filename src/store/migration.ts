import { createMigrate, type PersistedState } from 'redux-persist';

const migrations: Record<string, (state: PersistedState) => PersistedState> = {
  '0': (state) => {
    if (state && typeof state === 'object' && 'cast' in state) {
      return {
        ...state,
        character: {
          currentCharacter: (state as Record<string, unknown>).currentCharacter ?? null,
          cast: (state as Record<string, unknown>).cast ?? [],
        },
      };
    }
    return state;
  },
};

export const migrate = createMigrate(migrations, { debug: false });

export const MIGRATION_VERSION = 0;
