import { describe, it, expect } from 'vitest';

// Static guard: forbid CJS require() in source. Vite/ESM provides import.meta.glob
// and dynamic import() for runtime loading — require() throws ReferenceError in the browser.
// The regex intentionally matches ONLY `require(` and will NOT match import.meta.glob(...) or import(...).
const sources = import.meta.glob('../**/*.{ts,tsx,js,jsx,js}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const isGuardedFile = (path: string) =>
  !path.includes('.test.') && !path.includes('__tests__') && !path.includes('node_modules');

const REQUIRE_CALL = /\brequire\s*\(/;

describe('static guard: no CJS require() in source', () => {
  it('src/ contains no require() calls (use import.meta.glob or dynamic import)', () => {
    const offenders = Object.entries(sources)
      .filter(([path]) => isGuardedFile(path))
      .filter(([, src]) => typeof src === 'string' && REQUIRE_CALL.test(src))
      .map(([path]) => path);
    expect(offenders, offenders.join('\n')).toEqual([]);
  });
});
