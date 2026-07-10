import type { Character } from './character';
import type { ReactNode, ChangeEvent } from 'react';

export interface CardFrontProps {
  character: Character;
}

export interface CardBackProps {
  character: Character;
}

export interface ModsTableProps {
  character: Character;
}

export interface CardProps {
  character: Character;
}

export interface CharacterEditorProps {
  characterId: string | null;
  onChange: (data: { formData: Character }) => void;
}

export interface MiniCardProps {
  character: [string, Character];
  onClick: () => void;
}

export interface FileFieldProps {
  style?: Record<string, unknown>;
  accept?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>, modifiers: { ctrl: boolean; shift: boolean; meta: boolean }) => void;
  children: ReactNode;
}

export interface MarkedProps {
  md?: string;
  Component?: string;
  Options?: { inline?: boolean };
  [key: string]: unknown;
}

export interface ToolArrayFieldChildProps {
  widget: Record<string, unknown>;
}
