import type { Character } from '../../types/character'

export const stripUndefinedKeys = (obj: unknown): unknown => {
  if (typeof obj !== 'object' || obj === null) return obj;
  return Object.entries(obj as Record<string, unknown>).reduce(
    (acc: Record<string, unknown>, [key, value]) => {
      if (typeof value !== 'undefined') acc[key] = value;
      return acc;
    }, {}
  );
};

export function classifyMods(character: Character): Record<string, { ratings: string; name: string }[]> {
  const list: Record<string, { ratings: string; name: string }[]> = {};
  if (typeof character.type === 'object' && character.type !== null) {
    const [name, ratings] = Object.entries(character.type)[0];
    list.vehicle = [{ ratings: ratings as string, name }];
  }
  if (character.mods) {
    (character.mods as { location: string; name: string; ratings: string; mounted?: boolean }[]).forEach((item) => {
      if (!list[item.location]) list[item.location] = [];
      list[item.location].push(item);
    });
  }
  return list;
};
