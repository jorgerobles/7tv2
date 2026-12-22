import { useCallback, useEffect, useState } from 'react';
import { PanelLeft } from 'lucide-react';
import { Card } from './Card';
import { Canvas } from './Canvas';
import { Toolbar, Help, Rescue, SidebarThemeMenu } from './Ui';
import { CharacterEditor } from './CharacterEditor';
import { ThemeProvider } from '../themes';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './ui/resizable';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Button } from './ui/button';
import { readSidebarTheme, writeSidebarTheme, type SidebarTheme } from '@/lib/sidebarThemes';
import { isChrome } from 'react-device-detect';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { characterSelect, characterUpdate } from '../store';
import type { Character } from '../types/character';

const SIDEBAR_DEFAULT = 420;
const SIDEBAR_MIN = 340;
const DESKTOP_QUERY = '(min-width: 768px)';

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

function useIsDesktop() {
  const matches = () =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(DESKTOP_QUERY).matches
      : true;
  const [isDesktop, setIsDesktop] = useState(matches);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export default function App() {
  const dispatch = useAppDispatch();
  const { currentCharacter, cast } = useAppSelector((state) => state.character);
  const activeTheme = getActiveTheme(currentCharacter, cast);
  const isDesktop = useIsDesktop();
  const [sidebarTheme, setSidebarTheme] = useState<SidebarTheme>(() => readSidebarTheme());
  const changeSidebarTheme = useCallback((theme: SidebarTheme) => {
    setSidebarTheme(theme);
    writeSidebarTheme(theme);
  }, []);
  const [initialSidebar] = useState(() => {
    const stored = parseInt(localStorage.getItem('splitPos') || '', 10);
    return Number.isFinite(stored) ? Math.max(SIDEBAR_MIN, stored) : SIDEBAR_DEFAULT;
  });

  const deselectCharacter = useCallback(() => {
    dispatch(characterSelect({ id: null }));
  }, [dispatch]);

  const updateCharacter = useCallback((data: Record<string, unknown>) => {
    dispatch(characterUpdate((data as { formData: Character }).formData));
  }, [dispatch]);

  const sidebar = (
    <>
      <Toolbar />
      <Help />
      <CharacterEditor
        characterId={currentCharacter}
        onChange={updateCharacter}
      />
      <div className="ui paper flex justify-end gap-1 p-1">
        <SidebarThemeMenu value={sidebarTheme} onChange={changeSidebarTheme} />
        <Rescue />
      </div>
    </>
  );

  const canvas = (
    <Canvas onBackgroundClick={deselectCharacter}>
      <ChromeNag />
      {cast.map((character, j) => <Card character={character} key={j} />)}
    </Canvas>
  );

  return (
    <ThemeProvider theme={activeTheme}>
      <div className="App">
        {isDesktop ? (
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel
              id="sidebar"
              defaultSize={initialSidebar}
              minSize={SIDEBAR_MIN}
              onResize={(size) => {
                if (size.inPixels >= SIDEBAR_MIN) {
                  localStorage.setItem('splitPos', String(Math.round(size.inPixels)));
                }
              }}
            >
              {/* `ResizablePanel` drops unknown data-* props, so the themed surface is the child div. */}
              <div className="sidebar ui" data-sidebar-theme={sidebarTheme}>{sidebar}</div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel id="canvas" minSize={200}>
              {canvas}
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          <>
            {canvas}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="secondary"
                  className="fixed top-2 left-2 z-50"
                  aria-label="Open editor"
                >
                  <PanelLeft /> Editor
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[95vw] max-w-[420px] gap-0 p-0">
                <div className="sidebar ui" data-sidebar-theme={sidebarTheme}>{sidebar}</div>
              </SheetContent>
            </Sheet>
          </>
        )}
      </div>
    </ThemeProvider>
  );
}
