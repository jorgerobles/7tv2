import type { Character } from '../../types/character'
import { buildCardClassName } from '../../themes'
import { T, zip } from '../../index'
import { Marked } from '../Ui'

const stripUndefinedKeys = (obj: unknown): unknown => {
  if (typeof obj !== 'object' || obj === null) return obj;
  return Object.entries(obj as Record<string, unknown>).reduce(
    (acc: Record<string, unknown>, [key, value]) => {
      if (typeof value !== 'undefined') acc[key] = value;
      return acc;
    }, {}
  );
};

const StatBlock = ({ stats, className = "", zero = '0' }: { stats: Record<string, number | string>; className?: string; zero?: string }) => (
  <div className={"stats " + className}>
    {Object.entries(stats).map((entry, i) => {
      const [key, value] = entry;
      return <div key={i} className={key}><div>{key}</div><div><var>{(value) ? value : zero}</var></div></div>
    })}
  </div>
);

const Pic = ({ photo, className, tint }: { photo?: string; className?: string; tint?: number }) => {
  const style = photo ? { backgroundImage: "url(" + photo + ")" } : {};
  return <div className={['pic', className].join(" ")} style={style}><img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" style={{ filter: `hue-rotate(${tint || 0}deg)` }} /></div>
};

const Weapons = ({ items }: { items: { effects?: string | Record<string, string>; attack?: string; type?: string; strike?: number; range?: string }[] }) => {
  const colspan = (items.length && typeof items[0].effects == 'object') ? Object.keys(items[0].effects as Record<string, string>).length : 1;

  return <table className="weapons">
    <thead><tr><td rowSpan={2} className="attack">Attack</td><td className="range" rowSpan={2}>Range</td><td rowSpan={2} className="strike">Strike</td><td className="effects" colSpan={colspan}>Effects</td></tr>
      {(items.length && typeof items[0].effects == 'object') ? (<tr>{Object.keys(items[0].effects as Record<string, string>).map((key, i) => <td key={i} className={key}>{key}</td>)}</tr>) : undefined}
    </thead>
    <tbody>
      {items.map((item, i) => {
        const cleaned = { effects: '', attack: '', ...stripUndefinedKeys(item) as Record<string, unknown> } as typeof item & { effects: string };
        const effects = typeof cleaned.effects == 'string' ? { effects: cleaned.effects } : cleaned.effects;
        return <tr key={i}>
          <td className="attack" dangerouslySetInnerHTML={cleaned.attack?.length ? { __html: cleaned.attack } : { __html: "&nbsp;" }}></td>
          <td className="range">{cleaned.range}</td>
          <td className="strike">+{cleaned.strike}</td>
          {Object.entries(effects).map(([key, value]) => (
            <Marked key={key} Component='td' className={key} md={value as string} Options={{ inline: true }} />
          ))}
        </tr>
      })}
    </tbody>
  </table>
};

const Ratings = ({ value }: { value?: string }) => {
  const rx = /([0-9]+)\s\(([^)]*)\)/.exec(value || '');
  if (rx) {
    return <div className="ratings"><var data-extra={rx[2]}>{rx[1]}</var> <span> RATINGS</span></div>;
  }
  return <div className="ratings"><var>{value}</var> <span> RATINGS</span></div>;
};

const Trait = ({ object, full }: { object: { cost?: number; name?: string; level?: number; description?: string }; full?: boolean }) => {
  const { cost, name, level, description } = object;
  const stars = cost ? Array(cost).fill("").map((_, i) => <i key={i} className="icon-star_icon"></i>) : undefined;
  if (full) {
    return <p><strong><Marked md={name} Options={{ inline: true }} />{level ? ` (${level})` : ''}{stars ? " " : ""}{stars}</strong><br /><Marked md={description} /></p>;
  }
  return <span>{name}{level ? ` (${level})` : ''}{stars ? " " : ""}{stars}</span>;
};

const Description = ({ text }: { text?: string }) => (
  <p className="description"><Marked md={text} /></p>
);

const Title = ({ name = "", alignment = "", type = "" }: { name?: string; alignment?: string; type?: string | Record<string, string> }) => {
  const _type = typeof type == 'object' ? Object.keys(type)[0] : type;
  return <div className="title"><strong>{name}</strong> <i className={(_type || '').toLowerCase()} /> <span>{alignment} {_type}</span></div>;
};

type CustomGenre = string | { src?: string };

const Tags = ({ values, additional = [] }: { values: (string | { category: string; chr: string })[]; additional?: CustomGenre[] }) => {
  return <div className="tags">
    {values.filter(i => i).map((v, i) => {
      if (typeof v == 'string')
        return <i key={i} className={"icon-genre-core-" + v.toLowerCase()}></i>;
      return <i key={i} className={`font-7tv2-${v.category}`}>{v.chr}</i>;
    })}
    {(additional || []).filter(i => i).map((v, i) => {
      const src = typeof v === 'string' ? v : v?.src;
      return src ? <img key={i + values.length} src={src} alt="" /> : null;
    })}
  </div>;
};

const CheckRibbon = ({ stat, className }: { stat?: number; className?: string }) => {
  const slots = Array(Number(stat || 0)).fill("").map((_, i) => <div key={i}></div>);
  return <div className={["checkribbon", className].join(' ')}>{slots}</div>;
};

export function CardFront({ character }: { character: Character }) {
  const card = (character.__card || "Model").toLowerCase();
  const theme = (character.__theme || "core").toLowerCase();

  switch (card) {
    case "vehicle": return renderVehicle(character, card, theme);
    case "vehicle_large": return renderVehicleLarge(character, card, theme);
    case "unit": return renderUnit(character, card, theme);
    case "gadget_small": return renderGadget(character, card, theme);
    default: return renderModel(character, card, theme);
  }
}

function renderVehicle(character: Character, card: string, theme: string) {
  const { health = 0, ratings = 0, name, type, photo, description = "", weapons = [], __custom } = character;
  const __tint = __custom?.tint || 0;
  const __genres = __custom?.activeGenres || __custom?.genres || null;
  const tags = character.genres || [];
  const sfx = character.special_effects || [];
  const { capacity = 0, armour = 0, defence = 0 } = character.stats || {};

  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front' })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground">
      <Title name={name || undefined} type={type as string | Record<string, string> | undefined} />
      <Pic photo={photo} tint={__tint} />
      <StatBlock stats={{ capacity, armour, defence } as Record<string, number>} />
      {weapons?.length ? <Weapons items={weapons} /> : <Description text={description} />}
      <div className="sfxribbon">
        <dl><dt>Special effects</dt><dd>{sfx.map((s, i) => (<Trait key={i} object={s} />))}</dd></dl>
      </div>
      <Ratings value={String(ratings)} />
      <CheckRibbon stat={health} className="health" />
      <Tags values={tags} additional={__genres as unknown as CustomGenre[] | undefined} />
    </div>
  </div></div>;
}

function renderVehicleLarge(character: Character, card: string, theme: string) {
  const { health = 0, name, photo, description = "", weapons = [], __custom, ratings, type } = character;
  const __tint = __custom?.tint || 0;
  const __genres = __custom?.activeGenres || __custom?.genres || null;
  const tags = character.genres || [];
  const sfx = character.special_effects || [];
  const { move = 0, defence = 0, armour = 0, capacity = 0 } = character.stats || {};
  const vehicle = type ? Object.keys(type as Record<string, string>)[0].toLowerCase() : '';

  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front' })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground">
      <Title name={name || undefined} />
      <Pic className={vehicle} photo={photo} />
      <div className="contentblock">
        <StatBlock stats={{ move, armour, defence, capacity } as Record<string, number>} zero="-" />
        {weapons?.length ? <Weapons items={weapons} /> : <Description text={description} />}
        <StatBlock className="gear" stats={{ parked: "parked", slow: "slow", fast: "fast", reverse: "reverse" }} />
      </div>
      <CheckRibbon className="health" stat={health} />
      <Ratings value={ratings} />
    </div>
  </div></div>;
}

function renderUnit(character: Character, card: string, theme: string) {
  const { __custom } = character;
  const __tint = __custom?.tint || 0;
  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front' })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground"></div>
  </div></div>;
}

function renderModel(character: Character, card: string, theme: string) {
  const { fight = 0, shoot = 0, defence = 0, mind = 0, body = 0, spirit = 0 } = character.stats || {};
  const { health, ratings, weapons, name, role, type, photo, __custom } = character;
  const __tint = __custom?.tint || 0;
  const qlty = character.star_quality;
  const sfx = character.special_effects;
  const tags = character.genres || [];
  const __genres = __custom?.activeGenres || __custom?.genres || null;

  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front', role, type: typeof type === 'string' ? type : type ? Object.keys(type)[0] : undefined })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground" >
      <Title name={name || undefined} alignment={T(role)} type={type as string | Record<string, string> | undefined} />
      <Pic photo={photo} tint={__tint} />
      <StatBlock className="left" stats={{ fight, shoot, defence } as Record<string, number>} />
      <StatBlock className="right" stats={{ mind, body, spirit } as Record<string, number>} />
      <div className="sfxribbon">
        <dl><dt>Star quality</dt><dd>{qlty?.map((s, i) => (<Trait key={i} object={s} />))}</dd></dl>
        <dl><dt>Special effects</dt><dd>{sfx?.map((s, i) => (<Trait key={i} object={s} />))}</dd></dl>
      </div>
      <Weapons items={weapons || []} />
      <Ratings value={ratings || ''} />
      <CheckRibbon stat={health} className="health" />
      <Tags values={tags} additional={__genres as unknown as CustomGenre[] | undefined} />
    </div>
  </div></div>;
}

function renderGadget(character: Character, card: string, theme: string) {
  const sfx = character.special_effects;
  const { health, ratings, weapons, name, role, type, notes = '', __custom } = character;
  const __tint = __custom?.tint || 0;
  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front' })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground" ></div>
  </div></div>;
}
