// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error promise-queue has no types
import Queue from 'promise-queue';
import { loadYamlFile, saveYamlFile } from './yaml';
import { sendAsFile, sendAsImage } from './helpers';
import slug from 'slug';

interface CharacterSummary {
  id: string;
  name?: string | null;
  __card?: string;
  [key: string]: unknown;
}

export const loadCharacter = (e: React.ChangeEvent<HTMLInputElement>, action: (data: Record<string, unknown>, index: number) => void): void => {
  const files = e.target.files;
  if (!files) return;

  if (!window.characterLoader)
    window.characterLoader = new Queue(1, Infinity);

  for (const file of Array.from(files)) {
    window.characterLoader.add(loadYamlFile(file)).then((data: Record<string, unknown>[]) => {
      data.forEach((obj, i) => {
        action(obj, i);
      });
    }).catch(console.error);
  }
};

export const downloadCharacters = (characters: CharacterSummary[]): void => {
  sendAsFile("7TV_cast.yaml", saveYamlFile(characters, true), 'application/x-yaml');
};

export const downloadSingleCharacter = (character: CharacterSummary): void => {
  sendAsFile(
    "7TV_cast-" + slug(character.name || character.id) + ".yaml",
    saveYamlFile(character, false),
    'application/x-yaml'
  );
};

export const downloadCharactersAsImages = (cast: CharacterSummary[]): void => {
  cast.forEach(item => {
    sendAsImage(item.id, "7TV_cast-" + slug(item.name || item.id) + ".png");
  });
};
