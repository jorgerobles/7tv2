declare function require(path: string): unknown;

declare module 'js-yaml' {
  export function safeLoad(input: string): unknown;
  export function safeLoadAll(input: string, callback?: (doc: unknown) => void): unknown[];
  export function safeDump(input: unknown, options?: Record<string, unknown>): string;
}

declare module '*.yaml' {
  const data: unknown;
  export default data;
}

declare module '*.yml' {
  const data: unknown;
  export default data;
}

declare module '!raw-loader!*' {
  const content: string;
  export default content;
}

declare module '*.scss' {
  const content: string;
  export default content;
}

declare module '*.css' {
  const content: string;
  export default content;
}

declare module 'sort-by' {
  export default function sortBy<T>(...args: string[]): (a: T, b: T) => number;
}

interface __WebpackModuleApi {
  RequireContext: {
    keys: () => string[];
    (id: string): unknown;
    <T>(id: string): T;
    resolve: (id: string) => string;
  };
}

declare function require(
  context: string,
  callback: (name: string) => void,
  chunk?: RegExp,
  mode?: string,
  recursive?: boolean
): __WebpackModuleApi.RequireContext;

declare namespace NodeJS {
  interface Require {
    context: (
      directory: string,
      useSubdirectories?: boolean,
      regExp?: RegExp,
      mode?: string
    ) => __WebpackModuleApi.RequireContext;
  }
}

interface Window {
  characterLoader?: import('promise-queue').default;
}

declare module 'string-template' {
  function format(template: string, data: Record<string, unknown>): string;
  export default format;
}

declare module 'react-image-crop' {
  import { ComponentType } from 'react';
  interface ReactCropProps {
    src: string;
    crop?: { aspect?: number };
    onChange?: (crop: { aspect?: number }, pixelCrop: { x: number; y: number; width: number; height: number }) => void;
  }
  const ReactCrop: ComponentType<ReactCropProps>;
  export default ReactCrop;
}

declare module 'slug' {
  function slug(input: string, opts?: { replacement?: string }): string;
  export default slug;
}

declare module '@andrewray/react-split-pane' {
  import { ComponentType, ReactNode } from 'react';
  interface SplitPaneProps {
    split?: 'vertical' | 'horizontal';
    minSize?: number;
    defaultSize?: number;
    maxSize?: number;
    onChange?: (size: number) => void;
    children?: ReactNode;
  }
  const SplitPane: ComponentType<SplitPaneProps>;
  export default SplitPane;
}
