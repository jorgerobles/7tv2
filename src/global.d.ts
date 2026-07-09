declare function require(path: string): unknown;

declare module 'js-yaml' {
  export function safeLoad(input: string): unknown;
  export function safeLoadAll(input: string, callback?: (doc: unknown) => void): unknown[];
  export function safeDump(input: unknown, options?: Record<string, unknown>): string;
}

