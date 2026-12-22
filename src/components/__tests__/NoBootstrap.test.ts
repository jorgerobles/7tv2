import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Guard: fase-7 removes Bootstrap and the old SplitPane completely. Scan every source file
// (excluding this guard) for leftovers so a stray import can't creep back in.
const SRC = join(process.cwd(), 'src');
const SELF = 'NoBootstrap.test.ts';
const FORBIDDEN = [
  ['bootstrap', 'bootstrap'],
  ['react-bootstrap', 'react-bootstrap'],
  ['bootstrap-icons', 'bootstrap-icons'],
  ['@rjsf/react-bootstrap', '@rjsf/react-bootstrap'],
  ['@andrewray/react-split-pane', '@andrewray/react-split-pane'],
  ['bi-', '\\bbi-[a-z]'],
];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(tsx?|jsx?|css|scss|html)$/.test(name)) out.push(full);
  }
  return out;
}

describe('fase-7 — Bootstrap removal guard', () => {
  // Tests may name the forbidden tokens in negative assertions; scan app source only.
  const files = walk(SRC).filter(f => !f.includes('/__tests__/'));
  void SELF;

  it('has no Bootstrap or SplitPane references in source', () => {
    const hits: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const [label, pattern] of FORBIDDEN) {
        const re = pattern.includes('\\') ? new RegExp(pattern) : new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        if (re.test(text)) hits.push(`${file.replace(SRC, 'src')}: ${label}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('has no Bootstrap or SplitPane dependencies in package.json', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    expect(Object.keys(deps).filter(name =>
      /^(bootstrap|react-bootstrap|bootstrap-icons|@rjsf\/react-bootstrap|@andrewray\/react-split-pane)$/.test(name),
    )).toEqual([]);
  });

  it('has no dead Bootstrap reset/resizer stylesheets left on disk', () => {
    for (const name of ['resizer.css', 'reset.css', 're-reset.css']) {
      const full = join(SRC, 'assets', name);
      let exists = true;
      try { statSync(full); } catch { exists = false; }
      expect(exists, name).toBe(false);
    }
  });
});
