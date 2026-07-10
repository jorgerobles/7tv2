import type { Character } from '../../types/character';
import { classifyMods } from './helpers';

const CheckRibbon = ({ stat, className }: { stat?: number; className?: string }) => {
  const slots = Array(Number(stat || 0)).fill("").map((_, i) => <div key={i}></div>);
  return <div className={["checkribbon", className].join(' ')}>{slots}</div>;
};

export function ModsTable({ character }: { character: Character }) {

  return <div className="mods">{Object.entries(classifyMods(character)).map((entry, i) => {
    const [location, items] = entry;
    return <table key={i}><thead><tr>
      <th>{location}<CheckRibbon className={location.toLowerCase()} stat={character.stats?.[location.toLowerCase()] as number | undefined} /></th>
      <td>Ratings</td>
    </tr></thead><tbody>
      {(items as { ratings: string; name: string; mounted?: boolean }[]).map((mod, j) => {
        const indent = (/^([ ]+)/gi.exec(mod.name));
        return <tr key={j} className={mod.mounted ? "mounted" : ""}>
          <td className={["name", indent ? "indent" : ""].join(" ")}>{mod.name.replace(/^[ ]*/gi, '')}</td>
          <td className="ratings">{mod.ratings}</td>
        </tr>;
      })}
    </tbody></table>;
  })}</div>;
}
