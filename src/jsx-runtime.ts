// src/jsx-runtime.ts
// ============================================================
// Lab 2 — Part 1 & 3
// Exercise 1.2: Basic JSX Runtime Implementation
// Exercise 1.3: DOM Rendering System
// Part 3 — Exercise 3.1: Refs + CSS-in-JS style object support
//
// IMPORTANT FIXES:
// 1) DO NOT reset hookIndex inside each function component render.
// 2) Reset hookIndex once per whole render cycle (beginRenderCycle).
// 3) When switching between totally different "pages" (Dashboard/Counter/Todo),
//    global hooks can conflict -> we expose resetHooks() to clear state.
// ============================================================

export type Child = VNode | string | number | boolean | null | undefined;

export interface VNode {
  type: string | ComponentFunction;
  props: Record<string, any>;
  children: Child[];
}

export interface ComponentProps {
  children?: Child[];
  [key: string]: any;
}

export type ComponentFunction = (props: ComponentProps) => VNode;

// ============================================================
// Exercise 1.2: createElement
// ============================================================
export function createElement(
  type: string | ComponentFunction,
  props: Record<string, any> | null,
  ...children: Child[]
): VNode {
  const safeProps = props ?? {};
  const flat: Child[] = children
    .flat(Infinity as 1)
    .filter((c) => c !== null && c !== undefined && typeof c !== "boolean");

  return {
    type,
    props: safeProps,
    children: flat,
  };
}

// ============================================================
// Exercise 1.2: createFragment
// ============================================================
export function createFragment(
  props: Record<string, any> | null,
  ...children: Child[]
): VNode {
  return createElement("fragment", props, ...children);
}

// ============================================================
// Helpers: style & props
// ============================================================
function toKebabCase(input: string): string {
  return input.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function applyProps(el: HTMLElement, props: Record<string, any>) {
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined) continue;

    // Ref support
    if (key === "ref" && typeof value === "function") {
      value(el);
      continue;
    }

    // Events: onClick -> click, onInput -> input, ...
    if (key.startsWith("on") && typeof value === "function") {
      const evt = key.slice(2).toLowerCase();
      el.addEventListener(evt, value);
      continue;
    }

    // className
    if (key === "className") {
      el.setAttribute("class", String(value));
      continue;
    }

    // style (string or object)
    if (key === "style") {
      if (typeof value === "string") {
        el.setAttribute("style", value);
      } else if (typeof value === "object") {
        const styleObj = value as Record<string, string | number>;
        const css = Object.entries(styleObj)
          .map(([k, v]) => `${toKebabCase(k)}:${String(v)}`)
          .join(";");
        el.setAttribute("style", css);
      }
      continue;
    }

    // Boolean attributes
    if (typeof value === "boolean") {
      if (value) el.setAttribute(key, "");
      else el.removeAttribute(key);
      continue;
    }

    // Try property assignment first
    if (key in el) {
      // @ts-expect-error dynamic
      el[key] = value;
    } else {
      el.setAttribute(key, String(value));
    }
  }
}

// ============================================================
// Exercise 1.3: renderToDOM
// ============================================================
export function renderToDOM(
  vnode: VNode | string | number | null | undefined
): Node {
  // null/undefined => empty text
  if (vnode === null || vnode === undefined) {
    return document.createTextNode("");
  }

  // Text nodes
  if (typeof vnode === "string" || typeof vnode === "number") {
    return document.createTextNode(String(vnode));
  }

  // Fragments
  if (vnode.type === "fragment") {
    const frag = document.createDocumentFragment();
    for (const child of vnode.children) {
      if (child === null || child === undefined || typeof child === "boolean") continue;
      frag.appendChild(renderToDOM(child as any));
    }
    return frag;
  }

  // Function components
  if (typeof vnode.type === "function") {
    // ✅ IMPORTANT: DO NOT reset hookIndex here
    const props: ComponentProps = { ...vnode.props, children: vnode.children };
    const rendered = vnode.type(props);
    return renderToDOM(rendered);
  }

  // Regular DOM elements
  const el = document.createElement(vnode.type);
  applyProps(el, vnode.props);

  for (const child of vnode.children) {
    if (child === null || child === undefined || typeof child === "boolean") continue;
    el.appendChild(renderToDOM(child as any));
  }

  return el;
}

// ============================================================
// Exercise 1.3: mount
// ============================================================
export function mount(vnode: VNode, container: HTMLElement): void {
  // Save focus state before destroying DOM
  const activeEl = document.activeElement as HTMLInputElement | null;
  const activeId = activeEl?.id || null;
  const activeClassName = activeEl?.className || null;
  const activePlaceholder = activeEl?.getAttribute?.("placeholder") || null;
  const selectionStart = activeEl?.selectionStart ?? null;
  const selectionEnd = activeEl?.selectionEnd ?? null;

  container.innerHTML = "";
  container.appendChild(renderToDOM(vnode));

  // Restore focus after re-render
  if (activeEl && (activeId || activeClassName || activePlaceholder)) {
    let newEl: HTMLInputElement | null = null;

    if (activeId) {
      newEl = document.getElementById(activeId) as HTMLInputElement;
    }
    if (!newEl && activePlaceholder) {
      newEl = document.querySelector(`input[placeholder="${activePlaceholder}"]`) as HTMLInputElement;
    }
    if (!newEl && activeClassName) {
      newEl = document.querySelector(`input.${activeClassName.split(" ")[0]}`) as HTMLInputElement;
    }

    if (newEl && typeof newEl.focus === "function") {
      newEl.focus();
      // Restore cursor position
      if (selectionStart !== null && selectionEnd !== null && typeof newEl.setSelectionRange === "function") {
        try {
          newEl.setSelectionRange(selectionStart, selectionEnd);
        } catch (_) {
          // Some input types don't support setSelectionRange
        }
      }
    }
  }
}

// ============================================================
// Hooks: useState (global hook store, lab-grade)
// ============================================================
let hooks: any[] = [];
let hookIndex = 0;
let rerenderFn: (() => void) | null = null;

export function setRerender(fn: () => void) {
  rerenderFn = fn;
}

// Reset cursor ONCE per render cycle
export function beginRenderCycle() {
  hookIndex = 0;
}

// Clear ALL hook memory (use when switching "page"/route)
export function resetHooks() {
  hooks = [];
  hookIndex = 0;
}

export function useState<T>(initialValue: T): [() => T, (newValue: T) => void] {
  const idx = hookIndex;

  if (hooks[idx] === undefined) {
    hooks[idx] = initialValue;
  }

  const getValue = () => hooks[idx];

  const setValue = (newValue: T) => {
    hooks[idx] = newValue;
    rerenderFn?.();
  };

  hookIndex++;
  return [getValue, setValue];
}
