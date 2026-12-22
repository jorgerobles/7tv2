export interface Trait {
  name?: string;
  description?: string;
  cost?: number;
  level?: number;
  category?: string;
  chr?: string;
}

export interface Weapon {
  attack?: string;
  range?: string;
  strike?: number;
  effects?: string | Record<string, string>;
  type?: string;
}

export type CardType = 'model' | 'vehicle' | 'vehicle_large' | 'unit' | 'gadget_small';
export type ThemeId = 'core' | 'fantasy' | 'apocalypse' | 'pulp' | 'eighties';

export interface Character {
  id: string;
  name: string | null;
  __card: string;
  __theme: string;
  __version: string;
  profile?: string;
  role?: string;
  type?: string | Record<string, unknown>;
  photo?: string;
  description?: string;
  notes?: string;
  health?: number;
  ratings?: string;
  stats?: Record<string, number>;
  weapons?: Weapon[];
  genres?: string[];
  star_quality?: Trait[];
  special_effects?: Trait[];
  models?: { qty: number; model: string }[];
  __custom?: {
    tint?: number;
    /** Custom genre icon library (data URIs). */
    genres?: string[];
    /** Icons from the library currently applied to the card. */
    activeGenres?: string[];
  };
  customization?: string[];
  [key: string]: unknown;
}

export interface CharacterTemplate {
  __version: string;
  __card: string;
  __theme?: string;
  __custom?: Record<string, unknown>;
  name: string | null;
  stats?: Record<string, number>;
  [key: string]: unknown;
}

export function isCharacter(data: unknown): data is Character {
  if (typeof data !== 'object' || data === null) return false;
  const c = data as Record<string, unknown>;
  return typeof c.id === 'string' && typeof c.name === 'string' && typeof c.__card === 'string';
}
