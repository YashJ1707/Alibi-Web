// Just enough of a browser page for React to draw the screens on, so that a test can press
// buttons by name as a player would. Every <button> in the source is also numbered, so that
// a test can tell which of them were never pressed.
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act, createElement } from 'react';
import type { FunctionComponent } from 'react';
import { createServer } from 'vite';

const noop = () => {};
type Handler = (event: object) => void;

class Style {
  setProperty(name: string, value: string) { (this as Record<string, unknown>)[name] = value; }
}

/** An element, a piece of text, or the document itself. */
export class Node {
  readonly children: Node[] = [];
  readonly attributes = new Map<string, string>();
  readonly style = new Style() as Style & Record<string, unknown>;
  readonly classList = { add: noop, remove: noop };
  parentNode: Node | null = null;
  namespaceURI = 'http://www.w3.org/1999/xhtml';
  clientWidth = 900;
  clientHeight = 600;
  open = false;
  readonly nodeType: number;
  readonly nodeName: string;
  text: string;
  constructor(nodeType: number, nodeName: string, text = '') {
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.text = text;
  }

  get ownerDocument() { return page; }
  get tagName() { return this.nodeName; }
  get childNodes() { return this.children; }
  get firstChild(): Node | null { return this.children[0] ?? null; }
  get isConnected(): boolean { return this === page.body || (this.parentNode?.isConnected ?? false); }
  get options() { return this.all().filter((n) => n.nodeName === 'OPTION'); }
  get nodeValue() { return this.text; }
  set nodeValue(text: string) { this.text = text; }
  get textContent(): string { return this.text + this.children.map((c) => c.textContent).join(''); }
  set textContent(text: string) {
    this.children.length = 0;
    if (text) this.appendChild(new Node(3, '#text', text));
  }

  insertBefore(child: Node, next: Node | null) {
    child.parentNode?.removeChild(child);
    this.children.splice(next ? this.children.indexOf(next) : this.children.length, 0, child);
    child.parentNode = this;
    return child;
  }
  appendChild(child: Node) { return this.insertBefore(child, null); }
  removeChild(child: Node) {
    this.children.splice(this.children.indexOf(child), 1);
    child.parentNode = null;
    if (page.activeElement && !page.activeElement.isConnected) page.activeElement = page.body;
    return child;
  }
  setAttribute(name: string, value: unknown) { this.attributes.set(name, String(value)); }
  setAttributeNS(_: string, name: string, value: unknown) { this.setAttribute(name, value); }
  getAttribute(name: string) { return this.attributes.get(name) ?? null; }
  removeAttribute(name: string) { this.attributes.delete(name); }

  all(): Node[] { return this.children.flatMap((c) => [c, ...c.all()]); }
  contains(other: Node | null): boolean { return other !== null && (other === this || this.contains(other.parentNode)); }
  closest(selector: string): Node | null { return this.matches(selector) ? this : this.parentNode?.closest(selector) ?? null; }
  matches(selector: string): boolean {
    return selector.split(',').some((one) => {
      const [last, ...before] = one.trim().split(/\s+/).reverse() as [string, ...string[]];
      return this.isOne(last) && (!before.length || (this.parentNode?.closest(before.reverse().join(' ')) ?? null) !== null);
    });
  }
  private isOne(simple: string): boolean {
    if (this.nodeType !== 1) return false;
    return (simple.match(/\[[^\]]*\]|[.:]?[\w-]+/g) ?? []).every((part) => {
      if (part.startsWith('.')) return (this.getAttribute('class') ?? '').split(' ').includes(part.slice(1));
      if (part === ':disabled') return this.attributes.has('disabled');
      if (part.startsWith(':')) return false;
      const [, name, value] = /^\[([\w-]+)(?:="(.*)")?\]$/.exec(part) ?? [];
      if (name) return value === undefined ? this.attributes.has(name) : this.getAttribute(name) === value;
      return this.nodeName.toLowerCase() === part;
    });
  }
  querySelectorAll(selector: string) { return this.all().filter((n) => n.matches(selector)); }
  querySelector(selector: string) { return this.querySelectorAll(selector)[0] ?? null; }

  get dataset() {
    return Object.fromEntries([...this.attributes].filter(([k]) => k.startsWith('data-')).map(([k, v]) => [k.slice(5), v]));
  }
  getBoundingClientRect() { return { left: 0, top: 0, x: 0, y: 0, right: 900, bottom: 600, width: 900, height: 600 }; }
  focus() { if (!this.attributes.has('disabled')) page.activeElement = this; }
  blur() { page.activeElement = page.body; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  addEventListener() {}
  removeEventListener() {}
  setPointerCapture() {}
  scrollTo() {}
  scrollIntoView() {}

  /** What React was told to do with this element. */
  get props() {
    const key = Object.keys(this).find((k) => k.startsWith('__reactProps$'));
    return (key ? (this as unknown as Record<string, Record<string, unknown>>)[key]! : {});
  }
}

const page = {
  nodeType: 9, nodeName: '#document', activeElement: null as Node | null, visibilityState: 'visible',
  body: new Node(1, 'BODY'),
  createElement: (name: string) => new Node(1, name.toUpperCase()),
  createElementNS: (space: string, name: string) => Object.assign(new Node(1, name), { namespaceURI: space }),
  createTextNode: (text: string) => new Node(3, '#text', text),
  createComment: (text: string) => Object.assign(new Node(8, '#comment'), { data: text }),
  addEventListener: noop, removeEventListener: noop,
  querySelector: (s: string): Node | null => page.body.querySelector(s),
  querySelectorAll: (s: string): Node[] => page.body.querySelectorAll(s),
};

/** Numbers the buttons of a source file in the order they are written. */
const BUTTON = /<button\b/g;

export async function browser() {
  const window = {
    document: page, HTMLIFrameElement: class {}, addEventListener: noop, removeEventListener: noop,
    matchMedia: () => ({ matches: true, addEventListener: noop, removeEventListener: noop }),
  };
  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true, window, document: page, matchMedia: window.matchMedia, HTMLDialogElement: class {},
    CSS: { escape: (s: string) => s }, ResizeObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
  });
  const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-vite-'));
  const vite = await createServer({
    configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)), logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
    plugins: [{
      name: 'number-buttons', enforce: 'pre',
      transform(code, id) {
        if (!/[\\/](components|menu)[\\/]\w+\.tsx$/.test(id)) return null;
        let n = 0;
        return { code: code.replace(BUTTON, () => `<button data-source="${basename(id)} ${++n}"`), map: null };
      },
    }],
  });
  const { createRoot } = await import('react-dom/client');
  const pressed = new Set<string>();

  /** Draws a screen. `update` draws it again with other props. */
  const show = async (path: string, name: string, props: object) => {
    const component = (await vite.ssrLoadModule(path))[name] as FunctionComponent<object>;
    const box = page.body.appendChild(new Node(1, 'DIV'));
    page.activeElement = page.body;
    const root = createRoot(box as unknown as HTMLElement);
    const update = (next: object) => act(async () => root.render(createElement(component, next)));
    await update(props);
    const visible = (n: Node): boolean => n === box || (!n.attributes.has('hidden') && n.style.visibility !== 'hidden' && visible(n.parentNode!));
    const nameOf = (n: Node): string => {
      const by = n.getAttribute('aria-labelledby');
      return n.getAttribute('aria-label') ?? (by ? box.all().find((x) => x.getAttribute('id') === by)!.textContent : n.textContent);
    };
    const buttons = () => box.querySelectorAll('button').filter(visible);
    const send = (target: Node, handler: string, detail = 1, more: object = {}) => act(async () => {
      let stopped = false;
      let prevented = false;
      for (let at: Node | null = target; at && !stopped; at = at.parentNode) {
        (at.props[handler] as Handler | undefined)?.({
          target, currentTarget: at, detail, button: 0, timeStamp: 1e6, preventDefault: () => { prevented = true; }, stopPropagation: () => { stopped = true; }, ...more,
        });
      }
      const form = target.closest('form');
      if (handler === 'onClick' && target.getAttribute('type') === 'submit' && form && !prevented) {
        (form.props.onSubmit as Handler)({ target: form, currentTarget: form, preventDefault: noop });
      }
    });
    return {
      update, box,
      names: () => buttons().map((b) => nameOf(b) + (b.attributes.has('disabled') ? ' (off)' : '')),
      /** Presses the button of that name; there must be one, and it must be on. */
      press: async (wanted: string, detail = 1) => {
        const target = buttons().find((b) => nameOf(b) === wanted);
        if (!target) throw new Error(`No button "${wanted}" among: ${buttons().map(nameOf).join(' | ')}`);
        if (target.attributes.has('disabled')) throw new Error(`"${wanted}" is off`);
        pressed.add(target.getAttribute('data-source')!);
        await send(target, 'onClick', detail);
      },
      change: async (selector: string, value: string) => {
        const target = box.querySelector(selector)!;
        await act(async () => (target.props.onChange as Handler)({ target: { value }, currentTarget: { value } }));
      },
      /** Picks the radio button that stands for this. */
      choose: (value: string) => {
        const target = box.querySelectorAll('input').find((n) => n.props.value === value)!;
        return act(async () => (target.props.onChange as Handler)({ target, currentTarget: target }));
      },
      /** A key, where the keyboard is. */
      key: (key: string, shiftKey = false) => send(page.activeElement!, 'onKeyDown', 0, { key, shiftKey }),
      /** What the browser itself says to a dialog, as a phone's back button does. */
      cancel: (selector: string) => send(box.querySelector(selector)!, 'onCancel'),
      focused: () => nameOf(page.activeElement!),
      click: (selector: string) => send(box.querySelector(selector)!, 'onClick'),
      close: async () => {
        await act(async () => root.unmount());
        page.body.removeChild(box);
      },
    };
  };

  const all = ['components', 'menu'].flatMap((dir) => {
    const folder = fileURLToPath(new URL(`../src/${dir}/`, import.meta.url));
    return readdirSync(folder).filter((f) => f.endsWith('.tsx'))
      .flatMap((f) => [...readFileSync(join(folder, f), 'utf8').matchAll(BUTTON)].map((_, i) => `${f} ${i + 1}`));
  });
  const close = async () => {
    await vite.close();
    rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };
  return { show, close, unpressed: () => all.filter((b) => !pressed.has(b)) };
}
