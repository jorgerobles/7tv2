/* eslint-disable */
import React, { useState, useEffect } from 'react'
import { Dropdown, DropdownButton } from 'react-bootstrap';
import slug from 'slug';
import '../assets/fonts/din-cond/style.css';
import '../assets/fonts/veneer3/style.css';
import '../assets/card.scss'
import { sendAsImage } from '../lib/helpers'
import Yaml from "js-yaml"

import { T, zip } from '../index'
import { buildCardClassName } from '../themes'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { characterSelect, characterRemove } from '../store'

import { downloadSingleCharacter, Marked } from './Ui'

const stripUndefinedKeys = (obj) => {
    if (typeof obj !== 'object') return obj;
    obj = Object.entries(obj).reduce((acc, [key, value]) => {
        if (typeof value !== 'undefined') return Object.assign({}, acc, { [key]: value });
        return acc;
    }, {})
    return obj;
}

const stats = { fight: 10, shoot: 10, defence: 10, mind: 10, body: 10, spirit: 10 };

const StatBlock = ({ stats, className = "", zero = '0', ...rest }) => {
    return <div className={"stats " + className}>
        {Object.entries(stats).map((entry, i) => {
            let [key, value] = entry;
            return <div key={i} className={key}><div>{key}</div><div><var>{(value) ? value : zero}</var></div></div>
        })}
    </div>
}

const Pic = ({ photo, className, ...rest }) => {
    let style = photo ? { backgroundImage: "url(" + photo + ")" } : {};
    return <div className={['pic', className].join(" ")} style={style}><img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" style={{ filter: `hue-rotate(${rest.tint}deg)` }} /></div>
}

const Weapons = ({ items }) => {
    let colspan = (items.length && typeof items[0].effects == 'object') ? Object.keys(items[0].effects).length : 1

    return <table className="weapons">
        <thead><tr><td rowSpan="2" className="attack">Attack</td><td className="range" rowSpan="2">Range</td><td rowSpan="2" className="strike">Strike</td><td className="effects" colSpan={colspan}>Effects</td></tr>
            {(items.length && typeof items[0].effects == 'object') ? (<tr>{Object.keys(items[0].effects).map((key, i) => { return <td key={i} className={key}>{key}</td> })}</tr>) : undefined}
        </thead>
        <tbody>
            {items.map((item, i) => {
                item = { effects: '', attack: '', ...stripUndefinedKeys(item) }
                let effects = typeof item.effects == 'string' ? { effects: item.effects } : item.effects;

                return <tr className={slug(item.type || "").toLowerCase()} key={i}>
                    <td className="attack" dangerouslySetInnerHTML={item.attack.length ? { __html: item.attack } : { __html: "&nbsp;" }}></td><td className="range">{item.range}</td><td className="strike">+{item.strike}</td>
                    {Object.entries(effects).map((entry, i) => {
                        let [key, value] = entry;
                        return <Marked key={i} Component='td' className={key} md={value} Options={{ inline: true }} />
                    })}
                </tr>
            })}
        </tbody>
    </table>
}

function classifyMods(character) {
    let list = {}
    if (typeof character.type == 'object') {
        let [name, ratings] = Object.entries(character.type)[0]
        list['vehicle'] = [{ ratings, name }];
    }
    if (character.mods) {
        character.mods.forEach((item) => {
            if (list[item.location] == undefined)
                list[item.location] = [];
            list[item.location].push(item);
        })
    }
    return list
}

function ModsTable({ character }) {
    const [mods, setMods] = useState({})

    useEffect(() => {
        fetch(require('../data/mods.yaml')).then((response) => {
            response.text().then(function (txt) {
                setMods(Yaml.safeLoad(txt) || {})
            })
        })
    }, [])

    return <div className="mods">{Object.entries(classifyMods(character)).map((entry, i) => {
        return <table key={i}><thead><tr><th>{entry[0]}<CheckRibbon className={entry[0].toLowerCase()} stat={character.stats ? character.stats[entry[0].toLowerCase()] : undefined} /></th><td>Ratings</td></tr></thead><tbody>
            {entry[1].map((mod, j) => {
                let indent = (/^([ ]+)/gi.exec(mod.name))
                return <tr key={j} className={mod.mounted ? "mounted" : ""}><td className={["name", indent ? "indent" : ""].join(" ")}>{mod.name.replace(/^[ ]*/gi, '')}</td><td className="ratings">{mod.ratings}</td></tr>
            })}
        </tbody></table>
    })}</div>
}

const Ratings = ({ value }) => {
    let rx = /([0-9]+)\s\(([^)]*)\)/.exec(value);
    if (rx != null) {
        return <div className="ratings"><var data-extra={rx[2]}>{rx[1]}</var> <span> RATINGS</span></div>
    }
    return <div className="ratings"><var>{value}</var> <span> RATINGS</span></div>
}

const Trait = ({ object, full }) => {
    let { cost, name, level, description } = object
    let stars = cost ? Array(cost).fill("").map((v, i) => { return <i key={i} className="icon-star_icon"></i> }) : undefined
    if (full) {
        return <p><strong><Marked md={name} Options={{ inline: true }} />{level ? ` (${level})` : ''}{stars ? " " : ""}{stars}</strong><br /><Marked md={description} /></p>
    }
    return <span>{name}{level ? ` (${level})` : ''}{stars ? " " : ""}{stars}</span>
}

const Description = ({ text }) => {
    return <p className="description"><Marked md={text} /></p>
}

const Title = ({ name = "", alignment = "", type = "" }) => {
    let _type = typeof type == 'object' ? Object.keys(type)[0] : type;
    return <div className="title"><strong>{name}</strong> <i className={_type.toLowerCase()} /> <span>{alignment} {_type}</span></div>
}

const Tags = ({ values, additional = [] }) => {
    return <div className="tags">{values.filter(i => i).map((v, i) => {
        if (typeof (v) == 'string')
            return <i key={i} className={"icon-genre-core-" + slug(v || "").toLowerCase()}></i>
        return <i key={i} className={`font-7tv2-${v.category}`}>{v.chr}</i>
    })}
        {(additional || []).filter(i => i).map((v, i) => { return <img key={i + values.length} src={v.src} alt="" /> })}
    </div>
}

const CheckRibbon = ({ stat, className }) => {
    let slots = Array(Number(stat || 0)).fill("").map((v, i) => { return <div key={i}></div> })
    return <div className={["checkribbon", className].join(' ')}>{slots}</div>
}

function CardFrontRenderer({ character }) {
    const card = (character.__card || "Model").toLowerCase()
    const theme = (character.__theme || "core").toLowerCase()

    switch (card) {
        case "vehicle":
            return renderVehicle(card, theme)
        case "vehicle_large":
            return renderVehicleLarge(card, theme)
        case "unit":
            return renderUnit(card, theme)
        case "gadget_small":
            return renderGadget(card)
        default:
            return renderModel(card, theme)
    }

    function renderVehicle(card, theme) {
        let { health = 0, ratings = 0, name, type, photo, description = "", weapons = [], __custom } = character
        let __tint = __custom ? __custom.tint : 0
        let __genres = __custom ? __custom.genres : null
        let tags = character.genres || []
        let sfx = character.special_effects || [];
        let { capacity = 0, armour = 0, defence = 0 } = character.stats || {};

        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front' })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground">
                <Title name={name} type={type} />
                <Pic photo={photo} tint={__tint} />
                <StatBlock stats={{ capacity, armour, defence }} />
                {weapons.length ? <Weapons items={weapons} /> : <Description text={description} />}
                <div className="sfxribbon">
                    <dl><dt>Special effects</dt><dd>{sfx.map((s, i) => (<Trait key={i} object={s} />))}</dd></dl>
                </div>
                <Ratings value={ratings} />
                <CheckRibbon stat={health} className="health" />
                <Tags values={tags} additional={__genres} />
            </div>
        </div></div>
    }

    function renderVehicleLarge(card, theme) {
        let { health = 0, name, photo, description = "", weapons = [], __custom, ratings, type } = character
        let __tint = __custom ? __custom.tint : 0
        let __genres = __custom ? __custom.genres : null
        let tags = character.genres || []
        let sfx = character.special_effects || [];
        let { move = 0, defence = 0, armour = 0, capacity = 0, hood = 0, body = 0, engine = 0, trunk = 0, chassis = 0 } = character.stats || {};
        let vehicle = Object.keys(type)[0].toLowerCase();

        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front' })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground">
                <Title name={name} />
                <Pic className={vehicle} photo={photo} />
                <div className="contentblock">
                    <StatBlock stats={{ move, armour, defence, capacity }} zero="-" />
                    {weapons.length ? <Weapons items={weapons} /> : <Description text={description} />}
                    <StatBlock className="gear" stats={{ parked: "parked", slow: "slow", fast: "fast", reverse: "reverse" }} />
                </div>
                <CheckRibbon className="health" stat={health} />
                <Ratings value={ratings} />
            </div>
        </div></div>
    }

    function renderUnit(card, theme) {
        let { __custom } = character;
        let __tint = __custom ? __custom.tint : 0
        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front' })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground"></div>
        </div></div>
    }

    function renderModel(card, theme) {
        let { fight = 0, shoot = 0, defence = 0, mind = 0, body = 0, spirit = 0 } = character.stats || {};
        let { health, ratings, weapons, name, role, type, photo, __custom } = character
        let __tint = __custom ? __custom.tint : 0
        let qlty = character.star_quality
        let sfx = character.special_effects;
        let tags = character.genres || []
        let __genres = __custom ? __custom.genres : null

        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front', role, type })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground" >
                <Title name={name} alignment={T(role)} type={type} />
                <Pic photo={photo} tint={__tint} />
                <StatBlock className="left" stats={{ fight, shoot, defence }} />
                <StatBlock className="right" stats={{ mind, body, spirit }} />
                <div className="sfxribbon">
                    <dl><dt>Star quality</dt><dd>{qlty ? qlty.map((s, i) => (<Trait key={i} object={s} />)) : null}</dd></dl>
                    <dl><dt>Special effects</dt><dd>{sfx ? sfx.map((s, i) => (<Trait key={i} object={s} />)) : null}</dd></dl>
                </div>
                <Weapons items={weapons} />
                <Ratings value={ratings} />
                <CheckRibbon stat={health} className="health" />
                <Tags values={tags} additional={__genres} />
            </div>
        </div></div>
    }

    function renderGadget(card, theme) {
        let qlty = character.star_quality
        let sfx = character.special_effects;
        let { health, ratings, weapons, name, role, type, notes = '', __custom } = character
        let __tint = __custom ? __custom.tint : 0
        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'front' })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground" ></div>
        </div></div>
    }
}

function CardBackRenderer({ character }) {
    const card = (character.__card || "Model").toLowerCase()
    const theme = (character.__theme || "core").toLowerCase()

    switch (card) {
        case "vehicle_large":
            return renderVehicleLarge(card, theme);
        case "vehicle":
            return renderVehicle(card, theme)
        case "unit":
            return renderUnit(card, theme)
        case "gadget_small":
            return renderGadget(card, theme)
        default:
            return renderModel(card, theme)
    }

    function renderVehicle(card, theme) {
        let sfx = character.special_effects || [];
        let { name, type = "", notes = "", weapons = [], description = "", __custom } = character
        let __tint = __custom ? __custom.tint : 0
        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back' })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground">
                <Title name={name} type={type} />
                <section>
                    {weapons.length && description ? (<header>Description</header>) : undefined}
                    {weapons.length && description ? (<Description text={description} />) : undefined}
                    {sfx.length ? (<header>Special effects</header>) : undefined}
                    {sfx.map((v, i) => (<Trait key={i} object={v} full />))}
                    {notes ? (<header>Notes</header>) : undefined}
                    <p>{notes}</p>
                </section>
            </div>
        </div></div>
    }

    function renderVehicleLarge(card, theme) {
        let sfx = character.special_effects || [];
        let {
            name, type = "", notes = "", weapons = [], description = "", __custom, ratings, photo,
            hood, trunk, body, chassis, engine
        } = character
        let __tint = __custom ? __custom.tint : 0
        let vehicle = Object.keys(type)[0].toLowerCase();

        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back' })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground">
                <Title name={name} />
                <Pic className={vehicle} photo={photo} tint={__tint} />
                <section>
                    {weapons.length && description ? (<header>Description</header>) : undefined}
                    {weapons.length && description ? (<Description text={description} />) : undefined}
                    {sfx.length ? (<header>Special effects</header>) : undefined}
                    {sfx.map((v, i) => (<Trait key={i} object={v} full />))}
                    {notes ? (<header>Notes</header>) : undefined}
                    <p>{notes}</p>
                </section>
                <ModsTable character={character} />
                <div className="totalratings">{T('Total Vehicle Ratings')} <Ratings value={ratings} /></div>
            </div>
        </div></div>
    }

    function renderUnit(card, theme) {
        let { name, role, type = "", notes = "", models = [], description = "", photo, __custom } = character
        let __tint = __custom ? __custom.tint : 0
        let tags = character.genres || []
        let __genres = __custom ? __custom.genres : null
        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back' })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground">
                <Title name={name} alignment={T(role)} type={type} />
                <Tags values={tags} additional={__genres} />
                <div className="content">
                    <Description text={description} />
                    {models.map((m, i) => { return <dl className="model" key={i}><dt>{m.qty}</dt><dd>{m.model}</dd></dl> })}
                    <Pic photo={photo} tint={__tint} />
                </div>
            </div>
        </div></div>
    }

    function renderModel(card, theme) {
        let qlty = character.star_quality
        let sfx = character.special_effects;
        let { health, ratings, weapons, name, role, type, notes = '', __custom } = character
        let __tint = __custom ? __custom.tint : 0

        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back', role, type })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground">
                <Title name={name} alignment={T(role)} type={type} />
                <section>
                    {qlty && qlty.length ? <header>Star quality</header> : undefined}
                    {qlty ? qlty.map((v, i) => (<Trait key={i} object={v} full />)) : null}
                    {sfx && sfx.length ? <header>Special effects</header> : undefined}
                    {sfx ? sfx.map((v, i) => (<Trait key={i} object={v} full />)) : null}
                    {notes && (<header>Notes</header>)}
                    <p>{notes}</p>
                </section>
            </div>
        </div></div>
    }

    function renderGadget(card, theme) {
        let { name, play, weapon, cost, description, __custom } = character

        let strike = (weapon && weapon.length) ? weapon[0].strike : ''
        let range = (weapon && weapon.length) ? weapon[0].range : ''

        let __tint = __custom ? __custom.tint : 0

        let stars = cost ? Array(cost).fill("").map((v, i) => { return <i key={i} className="icon-star_icon"></i> }) : "Free"

        let stats = zip(Object.entries({ play, cost: stars, range, strike }).filter((i) => {
            let [key, value] = i;
            return String(value !== undefined ? value : "").length
        }))

        return <div className="cellophan"><div className={buildCardClassName({ theme, cardType: card, side: 'back' })}>
            <div className="background" style={{ filter: `hue-rotate(${__tint}deg)` }}></div>
            <div className="foreground">
                <Title name={name} />
                <section className="content">
                    <StatBlock stats={{ ...stats }} />
                    <Description text={description} />
                </section>
            </div>
        </div></div>
    }
}

export const CardFront = CardFrontRenderer
export const CardBack = CardBackRenderer

export function Card({ character }) {
    const dispatch = useAppDispatch()
    const currentCharacter = useAppSelector((state) => state.character.currentCharacter)
    const id = character.id
    const r = /_(large|small)$/gi.exec(character.__card)
    const cardsize = r ? r[1] : 'standard'

    return (<div
        className={["viewport", ((id == currentCharacter) ? "selected" : null), cardsize].join(" ")}
        onClick={e => { e.stopPropagation(); dispatch(characterSelect({ id })) }}
    >
        <div id={id}  >
            <CardFront character={character} />
            <CardBack character={character} />
        </div>
        <div className="ui paper" style={{ position: "absolute", right: 0 }}>
            <DropdownButton size="sm" title="" variant="warning" id={"ddb-" + id} >
                <Dropdown.Item eventKey="1" onClick={e => { dispatch(characterRemove({ id })) }}>Remove</Dropdown.Item>
                <Dropdown.Item eventKey="2" onClick={e => { downloadSingleCharacter(character) }}>Download</Dropdown.Item>
                <Dropdown.Item eventKey="3" onClick={e => { sendAsImage(id, "7TV_cast-" + slug(character.name || character.id) + ".png") }}>Download as Single Image</Dropdown.Item>
                <Dropdown.Item eventKey="4" onClick={e => { sendAsImage(id, "7TV_cast-" + slug(character.name || character.id) + "_{n}.png", { selector: '.cellophan' }) }}>Download as Separate Images</Dropdown.Item>
            </DropdownButton></div></div>)
}
