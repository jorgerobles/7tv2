# Type System Specification

## Overview
Añadir TypeScript strict mode al proyecto. Migrar archivos .js a .ts progresivamente, empezando por tipos del dominio (Character, Store, Actions).

## Current State
- 100% JavaScript sin tipos
- `/* eslint-disable */` en todos los archivos
- Sin tsconfig.json
- Props de componentes sin validación de tipos
- Action types como strings planos

## Requirements

### R1: TypeScript Configuration
- `tsconfig.json` con `strict: true`
- `jsx: "react-jsx"`
- `moduleResolution: "node"`
- `target: "es2020"`
- Paths: `@/*` → `src/*`
- Incluir `src/` exclude `node_modules`

### R2: Domain Types
```typescript
// src/types/character.ts
interface Character {
  id: string;
  name: string;
  __card: 'model' | 'vehicle' | 'vehicle_large' | 'unit' | 'gadget_small';
  __theme: 'core' | 'fantasy' | 'apocalypse' | 'pulp' | 'eighties';
  __version: string;
  role?: string;
  type?: string | Record<string, unknown>;
  photo?: string;
  stats: Record<string, number>;
  weapons?: Weapon[];
  health?: number;
  ratings?: string;
  genres?: string[];
  notes?: string;
  star_quality?: Trait[];
  special_effects?: Trait[];
  __custom?: { tint?: number; genres?: string[] };
  // card-type specific
  profile?: string;
  description?: string;
  models?: { qty: number; model: string }[];
  capacity?: number;
  armour?: number;
  defence?: number;
  [key: string]: unknown;
}
```

### R3: Store Types
```typescript
// src/types/store.ts
interface RootState {
  currentCharacter: string | null;
  cast: Character[];
}

type ReduxAction =
  | { type: 'CHARACTER_NEW'; payload?: Partial<Character> }
  | { type: 'CHARACTER_LOAD'; payload: Character }
  | { type: 'CHARACTER_REMOVE'; payload: { id: string } }
  | { type: 'CHARACTER_SELECT'; payload: { id: string | null } }
  | { type: 'CHARACTER_UPDATE'; payload: Character }
  | { type: 'CHARACTER_APPEND_TRAIT'; payload: { id: string; key: string; value: unknown } }
  | { type: 'CAST_CLEAR' };
```

### R4: Migration Path
- Redux Toolkit `createSlice` con tipos inferidos elimina necesidad de action types manuales
- `useAppDispatch` y `useAppSelector` hooks tipados reemplazan `connect()` sin tipo
- `redux-persist` schema versioning: v0 → v1 transform para datos existentes
