declare function require(path: string): unknown;

interface ImportMeta {
  glob<T = Record<string, unknown>>(
    pattern: string,
    options?: {
      eager?: boolean;
      query?: string;
      import?: string;
    }
  ): T;
}

declare module 'js-yaml' {
  export function load(input: string): unknown;
  export function loadAll(input: string, callback?: (doc: unknown) => void): unknown[];
  export function dump(input: unknown, options?: Record<string, unknown>): string;
}

declare module '*.yaml' {
  const data: unknown;
  export default data;
}

declare module '*.yaml?url' {
  const url: string;
  export default url;
}

declare module '*.yml' {
  const data: unknown;
  export default data;
}

declare module '*.scss' {
  const content: string;
  export default content;
}

declare module '*.css' {
  const content: string;
  export default content;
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
