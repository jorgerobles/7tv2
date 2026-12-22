import type { Character } from '../../types/character'
import { buildCardClassName } from '../../themes'
import { T, zip } from '../../index'
import { Marked } from '../Ui'
import { ModsTable } from './ModsTable'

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

const Title = ({ name = "", alignment = "", type = "" }: { name?: string | null; alignment?: string; type?: string | Record<string, unknown> }) => {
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

const Pic = ({ photo, className, tint }: { photo?: string; className?: string; tint?: number }) => {
  const style = photo ? { backgroundImage: "url(" + photo + ")" } : {};
  return <div className={['pic', className].join(" ")} style={style}><img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" style={{ filter: `hue-rotate(${tint || 0}deg)` }} /></div>
};

const StatBlock = ({ stats, className = "", zero = '0' }: { stats: Record<string, number | string>; className?: string; zero?: string }) => (
  <div className={"stats " + className}>
    {Object.entries(stats).map((entry, i) => {
      const [key, value] = entry;
      return <div key={i} className={key}><div>{key}</div><div><var>{(value) ? value : zero}</var></div></div>
    })}
  </div>
);

export function CardBack({ character }: { character: Character }) {
  const card = (character.__card || "Model").toLowerCase();
  const theme = (character.__theme || "core").toLowerCase();

  switch (card) {
    case "vehicle_large": return renderVehicleLarge(character, card, theme);
    case "vehicle": return renderVehicle(character, card, theme);
    case "unit": return renderUnit(character, card, theme);
    case "gadget_small": return renderGadget(character, card, theme);
    default: return renderModel(character, card, theme);
  }
}

function renderVehicle(character: Character, card: string, theme: string) {
  const sfx = character.special_effects || [];
  const { name, type = "", notes = "", weapons = [], description = "", __custom } = character;
  const __tint = __custom?.tint || 0;
  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back' })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground">
      <Title name={name} type={type} />
      <section>
        {weapons?.length && description ? (<header>Description</header>) : undefined}
        {weapons?.length && description ? (<Description text={description} />) : undefined}
        {sfx.length ? (<header>Special effects</header>) : undefined}
        {sfx.map((v, i) => (<Trait key={i} object={v} full />))}
        {notes ? (<header>Notes</header>) : undefined}
        <p>{notes}</p>
      </section>
    </div>
  </div></div>;
}

function renderVehicleLarge(character: Character, card: string, theme: string) {
  const sfx = character.special_effects || [];
  const { name, type = "", notes = "", weapons = [], description = "", __custom, ratings, photo } = character;
  const __tint = __custom?.tint || 0;
  const vehicle = type ? Object.keys(type as Record<string, string>)[0].toLowerCase() : '';

  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back' })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground">
      <Title name={name} />
      <Pic className={vehicle} photo={photo} tint={__tint} />
      <section>
        {weapons?.length && description ? (<header>Description</header>) : undefined}
        {weapons?.length && description ? (<Description text={description} />) : undefined}
        {sfx.length ? (<header>Special effects</header>) : undefined}
        {sfx.map((v, i) => (<Trait key={i} object={v} full />))}
        {notes ? (<header>Notes</header>) : undefined}
        <p>{notes}</p>
      </section>
      <ModsTable character={character} />
      <div className="totalratings">{T('Total Vehicle Ratings')} <Ratings value={ratings} /></div>
    </div>
  </div></div>;
}

function renderUnit(character: Character, card: string, theme: string) {
  const { name, role, type = "", notes = "", models = [], description = "", photo, __custom } = character;
  const __tint = __custom?.tint || 0;
  const tags = character.genres || [];
  const __genres = __custom?.activeGenres || __custom?.genres || null;
  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back' })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground">
      <Title name={name} alignment={T(role)} type={type} />
      <Tags values={tags} additional={(__genres as unknown as CustomGenre[]) || undefined} />
      <div className="content">
        <Description text={description} />
        {models?.map((m, i) => <dl className="model" key={i}><dt>{m.qty}</dt><dd>{m.model}</dd></dl>)}
        <Pic photo={photo} tint={__tint} />
      </div>
    </div>
  </div></div>;
}

function renderModel(character: Character, card: string, theme: string) {
  const qlty = character.star_quality;
  const sfx = character.special_effects;
  const { health, ratings, weapons, name, role, type, notes = '', __custom } = character;
  const __tint = __custom?.tint || 0;

  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back', role, type: typeof type === 'string' ? type : type ? Object.keys(type)[0] : undefined })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground">
      <Title name={name} alignment={T(role)} type={type} />
      <section>
        {qlty?.length ? <header>Star quality</header> : undefined}
        {qlty?.map((v, i) => (<Trait key={i} object={v} full />))}
        {sfx?.length ? <header>Special effects</header> : undefined}
        {sfx?.map((v, i) => (<Trait key={i} object={v} full />))}
        {notes && (<header>Notes</header>)}
        <p>{notes}</p>
      </section>
    </div>
  </div></div>;
}

function renderGadget(character: Character, card: string, theme: string) {
  const { name, play, cost, description, __custom } = character;
  const weapon = (character as Record<string, unknown>).weapon as { length: number; [0]: { strike?: string; range?: string } } | undefined;
  const strike = (weapon && weapon.length) ? weapon[0].strike : '';
  const range = (weapon && weapon.length) ? weapon[0].range : '';
  const __tint = __custom?.tint || 0;
  const stars = cost ? Array(cost).fill("").map((_, i) => <i key={i} className="icon-star_icon"></i>) : "Free";

  const stats = zip(Object.entries({ play, cost: stars, range, strike }).filter(([, value]) =>
    String(value !== undefined ? value : "").length
  ));

  return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back' })}>
    <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
    <div className="foreground">
      <Title name={name} />
      <section className="content">
        <StatBlock stats={{ ...stats } as Record<string, number | string>} />
        <Description text={description} />
      </section>
    </div>
  </div></div>;
}
