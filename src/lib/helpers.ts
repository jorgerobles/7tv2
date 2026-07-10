import html2canvas from 'html2canvas';

export function sendAsFile(filename: string, data: BlobPart, mimetype: string): void {
  const blob = new Blob([data], { type: mimetype });
  const tempLink = document.createElement('a');
  tempLink.href = window.URL.createObjectURL(blob);
  tempLink.setAttribute('download', filename);
  tempLink.style.display = 'none';
  document.body.appendChild(tempLink);
  tempLink.click();
  tempLink.remove();
}

interface ParsedDataUri {
  mime?: string;
  data?: Blob;
  [key: string]: unknown;
}

export function parseDataUri(data: string): ParsedDataUri {
  if (!data) return {};
  const rex = /data:([^;]+);(?:([^;]+)?;)+(base64,.*$)/gi;
  const result: ParsedDataUri = {};
  const groups = rex.exec(data);
  if (groups) {
    result.mime = groups[1];
  }
  if (groups && groups.length > 2) {
    groups.slice(2, groups.length - 1).forEach((item) => {
      const [key, value] = item.split('=');
      result[key] = value;
    });
  }
  result.data = dataURItoBlob(data);
  return result;
}

export function dataURItoBlob(dataURI: string): Blob {
  const byteString = atob(dataURI.split(',')[1]);
  const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

export function blobToDataURI(blob: Blob): Promise<string | ArrayBuffer | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

export function sendAsImage(
  domId: string,
  filename: string,
  opts: Record<string, unknown> = {}
): void {
  const el = document.getElementById(domId);
  if (!el) return;
  opts = Object.assign(opts, {
    logging: true,
    scale: 2,
    letterRendering: 1,
    allowTaint: true,
    useCORS: true,
  });
  const nodes = opts.selector
    ? (el.querySelectorAll(opts.selector as string) as NodeListOf<HTMLElement>)
    : ([el] as unknown as NodeListOf<HTMLElement>);

  nodes.forEach(function (node, index) {
    index = nodes.length > 1 ? index : ('' as unknown as number);
    getAsImage(node, opts)
      .then(function (dataUrl) {
        const link = document.createElement('a');
        link.download = filename.replace('{n}', String(index)) || '7tv_cast-' + domId + '.png';
        link.style.display = 'none';
        link.href = dataUrl as string;
        document.body.appendChild(link);
        link.click();
        link.remove();
      })
      .catch(console.warn);
  });
}

export function getAsImage(
  node: HTMLElement,
  opts: Record<string, unknown> = {}
): Promise<string | ArrayBuffer | null> {
  return new Promise((resolve) => {
    html2canvas(node, opts).then(function (canvas: HTMLCanvasElement) {
      resolve(canvas.toDataURL('image/png'));
    });
  });
}

export function insertAtCaret(
  txtarea: HTMLTextAreaElement | HTMLInputElement | null,
  text: string
): void {
  if (!txtarea) return;
  const scrollPos = txtarea.scrollTop;
  let strPos = 0;
  const br =
    txtarea.selectionStart !== undefined
      ? 'ff'
      : ((document as unknown as Record<string, unknown>).selection ? 'ie' : false);
  if (br === 'ie') {
    txtarea.focus();
    const range = ((document as unknown as Record<string, unknown>).selection as any).createRange();
    range.moveStart('character', -txtarea.value.length);
    strPos = range.text.length;
  } else if (br === 'ff') {
    strPos = txtarea.selectionStart ?? 0;
  }

  const front = txtarea.value.substring(0, strPos);
  const back = txtarea.value.substring(strPos, txtarea.value.length);
  txtarea.value = front + text + back;
  strPos += text.length;
  if (br === 'ie') {
    txtarea.focus();
    const ieRange = ((document as unknown as Record<string, unknown>).selection as any).createRange();
    ieRange.moveStart('character', -txtarea.value.length);
    ieRange.moveStart('character', strPos);
    ieRange.moveEnd('character', 0);
    ieRange.select();
  } else if (br === 'ff') {
    txtarea.selectionStart = strPos;
    txtarea.selectionEnd = strPos;
    txtarea.focus();
  }
  txtarea.scrollTop = scrollPos;
}

interface RequireContext {
  keys: () => string[];
  (id: string): unknown;
}

export const readContext = (ctx: RequireContext): Record<string, unknown> => {
  const keys = ctx.keys();
  const values = keys.map((k: string) => ctx(k));
  return keys.reduce(
    (obj: Record<string, unknown>, k: string, i: number) => ({ ...obj, [k]: values[i] }),
    {}
  );
};
