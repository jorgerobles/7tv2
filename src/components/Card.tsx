import { Dropdown, DropdownButton } from 'react-bootstrap';
import slug from 'slug';
import '../assets/fonts/din-cond/style.css';
import '../assets/fonts/veneer3/style.css';
import '../assets/card.scss';
import { sendAsImage } from '../lib/helpers';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { characterSelect, characterRemove } from '../store';
import { downloadSingleCharacter } from '../lib/export-helpers';
import { CardFront } from './card/CardFront';
import { CardBack } from './card/CardBack';
import type { Character } from '../types/character';

export { CardFront } from './card/CardFront';
export { CardBack } from './card/CardBack';
export { ModsTable } from './card/ModsTable';
export { classifyMods, stripUndefinedKeys } from './card/helpers';

export function Card({ character }: { character: Character }) {
  const dispatch = useAppDispatch();
  const currentCharacter = useAppSelector((state) => state.character.currentCharacter);
  const id = character.id;
  const r = /_(large|small)$/gi.exec(character.__card);
  const cardsize = r ? r[1] : 'standard';

  return (
    <div
      className={["viewport", ((id === currentCharacter) ? "selected" : null), cardsize].join(" ")}
      onClick={e => { e.stopPropagation(); dispatch(characterSelect({ id })); }}
    >
      <div id={id}>
        <CardFront character={character} />
        <CardBack character={character} />
      </div>
      <div className="ui paper" style={{ position: "absolute", right: 0 }}>
        <DropdownButton size="sm" title="" variant="secondary" id={"ddb-" + id}>
          <Dropdown.Item eventKey="1" onClick={() => dispatch(characterRemove({ id }))}>Remove</Dropdown.Item>
          <Dropdown.Item eventKey="2" onClick={() => downloadSingleCharacter(character)}>Download</Dropdown.Item>
          <Dropdown.Item eventKey="3" onClick={() => sendAsImage(id, "7TV_cast-" + slug(character.name || character.id) + ".png")}>Download as Single Image</Dropdown.Item>
          <Dropdown.Item eventKey="4" onClick={() => sendAsImage(id, "7TV_cast-" + slug(character.name || character.id) + "_{n}.png", { selector: '.cellophan' })}>Download as Separate Images</Dropdown.Item>
        </DropdownButton>
      </div>
    </div>
  );
}

export default Card;
