import jsPDF from 'jspdf';
import { sendAsFile, getAsImage } from './helpers';

const PAGE_WIDTH = 10.55;
const PAGE_HEIGHT = 7.55;
const MARGIN_X = 0.3;
const MARGIN_Y = 0.3;
const CARD_WIDTH = 5;
const CARD_HEIGHT = 3.5;
const CARD_OFFSETX = 0;
const CARD_OFFSETY = -0.03;

interface CardItem {
  dataURL: string | ArrayBuffer | null;
  type: string;
}

function dottedLine(doc: jsPDF, xFrom: number, yFrom: number, xTo: number, yTo: number, segmentLength: number): void {
  const a = Math.abs(xTo - xFrom);
  const b = Math.abs(yTo - yFrom);
  const c = Math.sqrt(Math.pow(a, 2) + Math.pow(b, 2));
  const fractions = c / segmentLength;
  const adjustedSegmentLength = (Math.floor(fractions) % 2 === 0) ? (c / Math.ceil(fractions)) : (c / Math.floor(fractions));
  const deltaX = adjustedSegmentLength * (a / c);
  const deltaY = adjustedSegmentLength * (b / c);
  let curX = xFrom, curY = yFrom;
  while (curX <= xTo && curY <= yTo) {
    doc.line(curX, curY, curX + deltaX, curY + deltaY);
    curX += 2 * deltaX;
    curY += 2 * deltaY;
  }
}

function cardFactor(type: string): [number, number] {
  switch (type) {
    case 'small': return [1, 0.5];
    case 'large': return [1, 2];
    default: return [1, 1];
  }
}

function cardGrid(type: string): { x: number; y: number }[] {
  const [fw, fh] = cardFactor(type);
  switch (type) {
    case 'small':
      return Array.from(Array(8).keys()).map((v) => ({ x: (v % 2) * CARD_WIDTH * fw + MARGIN_X, y: Math.floor(v / 2) * CARD_HEIGHT * fh + MARGIN_Y }));
    case 'large':
      return Array.from(Array(2).keys()).map((v) => ({ x: (v % 2) * CARD_WIDTH * fw + MARGIN_X, y: Math.floor(v / 2) * CARD_HEIGHT * fh + MARGIN_Y }));
    default:
      return Array.from(Array(4).keys()).map((v) => ({ x: (v % 2) * CARD_WIDTH * fw + MARGIN_X, y: Math.floor(v / 2) * CARD_HEIGHT * fh + MARGIN_Y }));
  }
}

function cardCuts(type: string, doc: jsPDF): void {
  doc.setLineWidth(0.01);
  doc.setDrawColor(255, 255, 255);
  switch (type) {
    case 'large':
      dottedLine(doc, 0, MARGIN_Y + CARD_HEIGHT + CARD_OFFSETY, PAGE_WIDTH, MARGIN_Y + CARD_HEIGHT + CARD_OFFSETY, 0.01);
      break;
    default:
      dottedLine(doc, MARGIN_X + CARD_WIDTH / 2, 0, MARGIN_X + CARD_WIDTH / 2, PAGE_HEIGHT, 0.05);
      dottedLine(doc, MARGIN_X + CARD_WIDTH, 0, MARGIN_X + CARD_WIDTH, PAGE_HEIGHT, 0.01);
      dottedLine(doc, MARGIN_X + CARD_WIDTH / 2 * 3, 0, MARGIN_X + CARD_WIDTH / 2 * 3, PAGE_HEIGHT, 0.05);
      dottedLine(doc, 0, MARGIN_Y + CARD_HEIGHT + CARD_OFFSETY, PAGE_WIDTH, MARGIN_Y + CARD_HEIGHT + CARD_OFFSETY, 0.01);
      break;
  }
}

function chunk<T>(r: T[], j: number, fn: (a: T, b: T) => boolean = () => false): T[][] {
  return r.reduce((a: T[][], b: T, i: number, g: T[]) => {
    if (!i || (j && !(a[a.length - 1].length % j)) || fn(b, g[!i ? i : i - 1])) a.push([]);
    a[a.length - 1].push(g[i]);
    return a;
  }, []);
}

interface CharacterSummary {
  id: string;
  __card: string;
  [key: string]: unknown;
}

export function downloadCharactersAsPDF(
  cast: CharacterSummary[],
  fileName: string = '7TVcast',
  status: (msg: string | null) => void = console.warn as unknown as (msg: string | null) => void
): void {
  const doc = new jsPDF({ orientation: 'landscape', format: [PAGE_WIDTH, PAGE_HEIGHT], unit: 'in' });

  let i = 0;
  const promises = cast.map((item) => {
    return new Promise<CardItem>((rs) => {
      getAsImage(document.getElementById(item.id)!).then((img) => {
        status("Processing image " + (++i) + "/" + cast.length);
        rs({ dataURL: img, type: item.__card.replace(/.*_(.*)$/, '$1') });
      }).catch(console.log);
    });
  });

  Promise.all(promises).then((items) => {
    chunk(items, 0, (a, b) => a.type !== b.type).forEach((c, cn) => {
      const positions = cardGrid(c[0].type);
      chunk(c, positions.length).forEach((itemsperpage, page) => {
        status("Generating page " + (page + 1));
        if (cn || page) doc.addPage();
        itemsperpage.forEach((item, j) => {
          const { dataURL, type } = item;
          const [fw, fh] = cardFactor(type);
          doc.addImage(dataURL as string, 'JPEG', positions[j].x, positions[j].y, CARD_WIDTH * fw, CARD_HEIGHT * fh);
        });
        cardCuts(c[0].type, doc);
      });
    });
    doc.save(fileName + '.pdf');
    status(null);
  });
}
