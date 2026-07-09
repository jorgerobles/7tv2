export type ThemeId = 'core' | 'fantasy' | 'apocalypse' | 'pulp' | 'eighties';

export interface StatColors {
  fight?: string;
  shoot?: string;
  defence?: string;
  mind?: string;
  body?: string;
  spirit?: string;
}

export interface TitleConfig {
  rotate?: boolean;
  color?: string;
  fontSize?: string;
  align?: 'center' | 'left' | 'right';
  hidden?: boolean;
}

export interface PicOverrides {
  width?: string;
  height?: string;
  left?: string;
  top?: string;
  borderRadius?: string;
  border?: string;
}

export interface CardTypeOverrides {
  front?: string;
  back?: string;
  stats?: { width?: string; noBackground?: boolean; colors?: StatColors };
  pic?: PicOverrides;
  backgrounds?: { front?: string; back?: string };
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  textColor: string;
  accentColor: string;
  emColor: string;
  backgrounds: {
    front: string;
    back: string;
    roles?: Record<string, { front: string; back: string }>;
  };
  statColors?: StatColors;
  title?: TitleConfig;
  overlayImage?: string;
  weaponIcons?: {
    font: string;
    generic?: string;
    range?: string;
    drive?: string;
    presence?: string;
  };
  hideSfxRibbon?: boolean;
  cardTypeOverrides?: Record<string, CardTypeOverrides>;
}
