import { useCallback } from 'react';
import { Card } from './Card';
import { Toolbar, Help, Rescue } from './Ui';
import { CharacterEditor } from './CharacterEditor';
import { ThemeProvider } from '../themes';
import SplitPane from '@andrewray/react-split-pane';
import '../assets/resizer.css';
import { isChrome } from 'react-device-detect';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { characterSelect, characterUpdate } from '../store';
import type { Character } from '../types/character';

const ChromeNag = () => {
  if (!isChrome)
    return <div className="chromeNag">Please use Chrome browser for a better experience</div>;
  return null;
};

function getActiveTheme(currentCharacter: string | null, cast: Character[]): string {
  if (!currentCharacter) return 'core';
  const char = cast.find(c => c.id === currentCharacter);
  return (char && char.__theme) || 'core';
}

export default function App() {
  const dispatch = useAppDispatch();
  const { currentCharacter, cast } = useAppSelector((state) => state.character);
  const activeTheme = getActiveTheme(currentCharacter, cast);

  const deselectCharacter = useCallback(() => {
    dispatch(characterSelect({ id: null }));
  }, [dispatch]);

  const updateCharacter = useCallback((data: Record<string, unknown>) => {
    dispatch(characterUpdate((data as { formData: Character }).formData));
  }, [dispatch]);

  return (
    <ThemeProvider theme={activeTheme}>
      <div className="App">
        <SplitPane split="vertical" minSize={300}
          defaultSize={parseInt(localStorage.getItem('splitPos') || '300', 10)}
          onChange={(size: number) => localStorage.setItem('splitPos', String(size))}
        >
          <div className="sidebar ui ">
            <Toolbar />
            <Help />
            <CharacterEditor
              characterId={currentCharacter}
              onChange={updateCharacter}
            />
            <Rescue />
          </div>
          <div className="canvas" onClick={deselectCharacter}>
            <ChromeNag />
            {cast.map((character, j) => <Card character={character} key={j} />)}
          </div>
        </SplitPane>
      </div>
    </ThemeProvider>
  );
}
