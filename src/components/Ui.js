/* eslint-disable */
import { useState, useRef, useEffect, useCallback } from 'react';
import Queue from 'promise-queue';
import ReactDOM from 'react-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { loadYamlFile, saveYamlFile } from '../lib/yaml';
import { SplitButton, Button, ButtonToolbar, Dropdown, DropdownButton, Collapse } from 'react-bootstrap';
import { sendAsFile, sendAsImage, getAsImage } from '../lib/helpers'
import slug from 'slug';
import jsPDF from 'jspdf';
import '../assets/fonts/din-cond/style.css';
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { characterNew, characterLoad, castClear } from '../store'

import sortBy from 'sort-by'

const PAGE_WIDTH = 10.55;
const PAGE_HEIGHT = 7.55;
const MARGIN_X = 0.3;
const MARGIN_Y = 0.3;
const CARD_WIDTH = 5;
const CARD_HEIGHT = 3.5;
const CARD_OFFSETX = 0;
const CARD_OFFSETY = -0.03

export function FileField({ style, accept, onChange, children }) {
    const inputRef = useRef(null)
    const clickerRef = useRef(null)

    const handleClick = useCallback((ce) => {
        ce.preventDefault();
        if (inputRef.current.__changeHandler)
            inputRef.current.removeEventListener('change', inputRef.current.__changeHandler)
        inputRef.current.value = "";
        inputRef.current.__changeHandler = (e) => {
            e.preventDefault();
            onChange(e, { ctrl: ce.ctrlKey, shift: ce.shiftKey, meta: ce.metaKey })
        }
        inputRef.current.addEventListener('change', inputRef.current.__changeHandler)
        inputRef.current.click();
    }, [onChange])

    useEffect(() => {
        const el = clickerRef.current
        el.addEventListener('click', handleClick)
        return () => el.removeEventListener('click', handleClick)
    }, [handleClick])

    return <span style={style} >
        <span ref={clickerRef}>{children}</span>
        <input type="file" ref={inputRef} multiple style={{ display: "none" }} accept={accept} />
    </span>
}

export const loadCharacter = (e, action) => {
    let self = this
    let files = e.target.files;
    if (!window.characterLoader)
        window.characterLoader = new Queue(1, Infinity)

    for (let file of files) {
        window.characterLoader.add(loadYamlFile(file)).then((data) => {
            data.forEach((obj, i) => {
                action(obj, i)
            }, this);

        }).catch(console.error)
    }
}

export const downloadCharacters = (characters) => {
    sendAsFile("7TV_cast.yaml", saveYamlFile(characters, true), 'application/x-yaml')
}

export const downloadSingleCharacter = (character) => {
    sendAsFile("7TV_cast-" + slug(character.name || character.id) + ".yaml", saveYamlFile(character, false), 'application/x-yaml');
}

export const downloadCharactersAsImages = (cast) => {
    cast.forEach(item => {
        sendAsImage(item.id, "7TV_cast-" + slug(item.name || item.id) + ".png");
    })
}

const dottedLine = function (doc, xFrom, yFrom, xTo, yTo, segmentLength) {
    var a = Math.abs(xTo - xFrom);
    var b = Math.abs(yTo - yFrom);
    var c = Math.sqrt(Math.pow(a, 2) + Math.pow(b, 2));

    var fractions = c / segmentLength;
    var adjustedSegmentLength = (Math.floor(fractions) % 2 === 0) ? (c / Math.ceil(fractions)) : (c / Math.floor(fractions));

    var deltaX = adjustedSegmentLength * (a / c);
    var deltaY = adjustedSegmentLength * (b / c);

    var curX = xFrom, curY = yFrom;
    while (curX <= xTo && curY <= yTo) {
        doc.line(curX, curY, curX + deltaX, curY + deltaY);
        curX += 2 * deltaX;
        curY += 2 * deltaY;
    }
}

const getImageDimensions = (file) => {
    return new Promise(function (resolved, rejected) {
        var i = new Image()
        i.onload = function () {
            resolved({ w: i.width, h: i.height })
        };
        i.src = file
    })
}

export const downloadCharactersAsPDF = (cast, fileName = '7TVcast', status = console.warn) => {
    let doc = new jsPDF({ orientation: 'landscape', format: [PAGE_WIDTH, PAGE_HEIGHT], unit: 'in' });

    var i = 0;
    let promises = cast.sort(sortBy('__card')).map((item) => {
        return new Promise((rs, rj) => {
            getAsImage(document.getElementById(item.id)).then((img) => {
                status("Processing image " + (++i) + "/" + cast.length);
                rs({ dataURL: img, type: item.__card.replace(/.*_(.*)$/, '$1') })
            }).catch(console.log);
        })
    });

    Promise.all(promises).then((items) => {
        chunk(items, 0, (i, p) => { return i.type !== p.type; }).forEach((c, cn) => {
            let positions = cardGrid(c[0].type);
            chunk(c, positions.length).forEach((itemsperpage, page) => {

                status("Generating page " + (page + 1))
                if (cn || page) doc.addPage();
                itemsperpage.forEach((item, j) => {
                    let { dataURL, type } = item;
                    let [fw, fh] = cardFactor(type);
                    doc.addImage(dataURL, 'JPEG', positions[j].x, positions[j].y, CARD_WIDTH * fw, CARD_HEIGHT * fh)
                })
                cardCuts(c[0].type, doc)
            });
        });
        doc.save(fileName + '.pdf')
        status(null)
    })
}

const chunk = (r, j, fn = (i) => { return false; }) => r.reduce((a, b, i, g) => {
    if (!i || j && (!(a[a.length - 1].length % j)) || (fn(b, g[!i ? i : i - 1]))) a.push([])
    a[a.length - 1].push(g[i])
    return a;
}, []);

const cardGrid = function (type) {
    let [fw, fh] = cardFactor(type);

    switch (type) {
        case 'small':
            return Array.from(Array(8).keys()).map((v) => ({ x: (v % 2) * CARD_WIDTH * fw + MARGIN_X, y: Math.floor(v / 2) * CARD_HEIGHT * fh + MARGIN_Y }));
        case 'large':
            return Array.from(Array(2).keys()).map((v) => ({ x: (v % 2) * CARD_WIDTH * fw + MARGIN_X, y: Math.floor(v / 2) * CARD_HEIGHT * fh + MARGIN_Y }));
        default:
            return Array.from(Array(4).keys()).map((v) => ({ x: (v % 2) * CARD_WIDTH * fw + MARGIN_X, y: Math.floor(v / 2) * CARD_HEIGHT * fh + MARGIN_Y }));
    }
}

const cardCuts = function (type, doc) {
    doc.setLineWidth(0.01)
    doc.setDrawColor(255, 255, 255);
    switch (type) {
        case 'large':
            dottedLine(doc, 0, MARGIN_Y + CARD_HEIGHT + CARD_OFFSETY, PAGE_WIDTH, MARGIN_Y + CARD_HEIGHT + CARD_OFFSETY, 0.01)
            break;
        default:
            dottedLine(doc, MARGIN_X + CARD_WIDTH / 2, 0, MARGIN_X + CARD_WIDTH / 2, PAGE_HEIGHT, 0.05)
            dottedLine(doc, MARGIN_X + CARD_WIDTH, 0, MARGIN_X + CARD_WIDTH, PAGE_HEIGHT, 0.01)
            dottedLine(doc, MARGIN_X + CARD_WIDTH / 2 * 3, 0, MARGIN_X + CARD_WIDTH / 2 * 3, PAGE_HEIGHT, 0.05)
            dottedLine(doc, 0, MARGIN_Y + CARD_HEIGHT + CARD_OFFSETY, PAGE_WIDTH, MARGIN_Y + CARD_HEIGHT + CARD_OFFSETY, 0.01)
            break;
    }
}

const cardFactor = function (type) {
    switch (type) {
        case 'small': return [1, 0.5];
        case 'large': return [1, 2];
        default: return [1, 1];
    }
}

export const Marked = ({ md = "", Component = "span", Options = {}, ...rest }) => {
    let __html = marked(md, Options);
    if (Options.inline) __html = __html.replace(/^<p>/gi, '').replace(/<\/p>[\r\n]*$/gi, '').replace(/[\r\n]/gi, '')
    return <Component {...{ ...rest }} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(__html) }} />
}

export function Toolbar() {
    const dispatch = useAppDispatch()
    const cast = useAppSelector((state) => state.character ? state.character.cast : state.cast)
    const [status, setStatus] = useState(null)

    return <div className="ui paper editorToolBar">
        <h2 className="din" style={{ textAlign: "center", marginBottom: 0 }}>7TV Studios</h2>
        <h5 className="din" style={{ textAlign: "center", marginTop: 0 }}> casting agency</h5>
        <div style={{ margin: 5 }}>
            <DropdownButton variant="primary" size="sm" title="New" id="new_model" >
                <Dropdown.Item eventKey="1" onClick={e => dispatch(characterNew())}>Character</Dropdown.Item>
                <Dropdown.Item eventKey="2" onClick={e => dispatch(characterNew({ __card: 'vehicle' }))}>Vehicle</Dropdown.Item>
                <Dropdown.Item eventKey="3" onClick={e => dispatch(characterNew({ __card: 'vehicle_large' }))}>Extended Vehicle</Dropdown.Item>
                <Dropdown.Item eventKey="4" onClick={e => dispatch(characterNew({ __card: 'unit' }))}>Unit</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item eventKey="5" onClick={e => dispatch(characterNew({ __card: 'gadget_small' }))}>Gadget</Dropdown.Item>
            </DropdownButton>

            <FileField style={{ display: "block", margin: "5px 0 5px 0" }} accept=".yaml" onChange={e => loadCharacter(e, (file) => dispatch(characterLoad(file)))}><Button block size="sm" variant="success"> Load .Yaml</Button></FileField>

            <Button block size="sm" onClick={e => downloadCharacters(cast)} variant="warning"> Download as .Yaml</Button>
            <Button block size="sm" onClick={e => downloadCharactersAsImages(cast)} variant="danger"> Download as Single Images</Button>
            <Button block size="sm" onClick={e => downloadCharactersAsPDF(cast, null, (s) => setStatus(s ? "(" + s + ")" : ''))} variant="danger"> Download as PDF {status}</Button>
            <Button block size="sm" onClick={e => { if (confirm('Are you sure? This will wipe all the current cards! It is a bloody nuke!')) dispatch(castClear()); }} variant="info"> Reset all</Button>
        </div>
    </div>
}

export function Help() {
    const [open, setOpen] = useState(false)

    return <div className="ui paper" style={{ margin: 5 }} >
        <Button block size="sm" onClick={() => setOpen(!open)} variant="secondary">Help</Button>
        <Collapse in={open}><div className="help" dangerouslySetInnerHTML={{ __html: marked(require("!raw-loader!../HELP.md")) }} ></div></Collapse>
    </div>
}

const downloadSnapshot = function (state) {
    let d = new Date();
    sendAsFile("7TV-debug-" + d + ".json", JSON.stringify(state), 'application/json');
}

export function Rescue() {
    const state = useAppSelector((s) => s)

    return <div className="ui paper"> <DropdownButton variant="primary" size="sm" title="Debug" id="new_model" dropup >
        <Dropdown.Item eventKey="1" onClick={e => downloadSnapshot(state)}>Download data snapshot</Dropdown.Item>
    </DropdownButton></div>
}
