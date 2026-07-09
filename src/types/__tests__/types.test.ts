import type { Character, Weapon, Trait, CardType, ThemeId } from '../character';
import type { RootState, ReduxAction } from '../store';
import type { ThemeConfig, StatColors } from '../theme';

describe('type-level constraints', () => {
  it('CardType union rejects invalid values', () => {
    const valid: CardType = 'model';
    expect(valid).toBe('model');
    // @ts-expect-error 'spaceship' is not a CardType
    const _invalid: CardType = 'spaceship';
    void _invalid;
  });

  it('ThemeId union rejects invalid values', () => {
    const valid: ThemeId = 'fantasy';
    expect(valid).toBe('fantasy');
    // @ts-expect-error 'dark' is not a ThemeId
    const _invalid: ThemeId = 'dark';
    void _invalid;
  });

  it('Character requires id, name, __card, __version', () => {
    const char: Character = {
      id: 'abc',
      name: 'Test',
      __card: 'model',
      __theme: 'core',
      __version: '1.0',
      stats: {},
    };
    expect(char.id).toBe('abc');
  });

  it('Character rejects missing required fields', () => {
    // @ts-expect-error missing id, name, __card, __version
    const _invalid: Character = { stats: {} };
    void _invalid;
  });

  it('Weapon allows partial fields', () => {
    const w: Weapon = { attack: 'sword' };
    expect(w.attack).toBe('sword');
  });

  it('Trait allows partial fields', () => {
    const t: Trait = { name: 'Strong' };
    expect(t.name).toBe('Strong');
  });

  it('ReduxAction narrows on CHARACTER_NEW', () => {
    const action: ReduxAction = { type: 'CHARACTER_NEW' };
    if (action.type === 'CHARACTER_NEW') {
      expect(action.payload).toBeUndefined();
    }
  });

  it('ReduxAction narrows on CAST_CLEAR (no payload)', () => {
    const action: ReduxAction = { type: 'CAST_CLEAR' };
    // @ts-expect-error CAST_CLEAR has no payload
    void action.payload;
  });

  it('ReduxAction narrows on CHARACTER_REMOVE', () => {
    const action: ReduxAction = { type: 'CHARACTER_REMOVE', payload: { id: '123' } };
    if (action.type === 'CHARACTER_REMOVE') {
      expect(action.payload.id).toBe('123');
    }
  });

  it('ReduxAction narrows on CHARACTER_SELECT with null', () => {
    const action: ReduxAction = { type: 'CHARACTER_SELECT', payload: { id: null } };
    expect(action.payload.id).toBeNull();
  });

  it('RootState has currentCharacter and cast', () => {
    const state: RootState = { currentCharacter: null, cast: [] };
    expect(state.currentCharacter).toBeNull();
    expect(state.cast).toEqual([]);
  });

  it('StatColors allows partial color keys', () => {
    const colors: StatColors = { fight: '#ff0000' };
    expect(colors.fight).toBe('#ff0000');
  });

  it('ThemeConfig has required fields', () => {
    const config: ThemeConfig = {
      id: 'core',
      name: 'Core',
      textColor: '#000',
      accentColor: '#fff',
      emColor: '#ccc',
      backgrounds: { front: 'url(a)', back: 'url(b)' },
    };
    expect(config.id).toBe('core');
  });

  it('Character extra keys via index signature', () => {
    const char: Character = {
      id: 'x',
      name: 'X',
      __card: 'model',
      __theme: 'core',
      __version: '1',
      stats: {},
      customField: 'yes',
    };
    expect(char.customField).toBe('yes');
  });
});
