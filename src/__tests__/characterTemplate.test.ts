import { describe, it, expect } from 'vitest';
import { getTemplateCharacterNew } from '../store/characterSlice';

describe('getTemplateCharacterNew', () => {
  it('returns the model blank by default', () => {
    const blank = getTemplateCharacterNew();
    expect(blank).toBeTruthy();
    expect(blank.__card).toBe('Model');
  });

  it('returns the requested card-type blank', () => {
    const blank = getTemplateCharacterNew('unit');
    expect(blank).toBeTruthy();
    expect((blank.__card as string).toLowerCase()).toBe('unit');
  });

  it('falls back to model for an unknown card type', () => {
    const blank = getTemplateCharacterNew('does-not-exist');
    expect(blank).toBeTruthy();
    expect(blank.__card).toBe('Model');
  });

  it('returns a distinct deep clone each call (no shared mutation across characters)', () => {
    const a = getTemplateCharacterNew('model');
    const b = getTemplateCharacterNew('model');
    expect(a).not.toBe(b);
    expect(a).toEqual(b);
  });
});
