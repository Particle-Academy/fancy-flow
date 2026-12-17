import { act, createElement, useLayoutEffect, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach } from "vitest";

export { act };
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const roots = new Map<HTMLElement, { root: Root; mounted: boolean }>();

export function render(element: ReactNode) {
  const container = document.createElement("div");
  document.body.append(container);
  const record = { root: createRoot(container), mounted: true };
  roots.set(container, record);
  act(() => record.root.render(element));
  return {
    container,
    rerender(next: ReactNode) { act(() => record.root.render(next)); },
    unmount() {
      if (!record.mounted) return;
      act(() => record.root.unmount());
      record.mounted = false;
    },
  };
}
export function cleanup() {
  for (const [container, record] of roots) {
    if (record.mounted) act(() => record.root.unmount());
    if (container.parentNode === document.body) container.remove();
  }
  roots.clear();
}
afterEach(cleanup);

export function renderHook<T, P = undefined>(read: (props: P) => T, options: { initialProps?: P } = {}) {
  let props = options.initialProps as P;
  const result = { current: undefined as T };
  function Probe() {
    const value = read(props);
    useLayoutEffect(() => { result.current = value; });
    return null;
  }
  const view = render(createElement(Probe));
  return {
    result,
    rerender(nextProps?: P) { props = nextProps as P; view.rerender(createElement(Probe)); },
    unmount: view.unmount,
  };
}

function dispatch(target: EventTarget, event: Event) {
  let accepted = false;
  act(() => { accepted = target.dispatchEvent(event); });
  return accepted;
}
export const fireEvent = {
  click(target: EventTarget, init: MouseEventInit = {}) {
    return dispatch(target, new MouseEvent("click", { bubbles: true, cancelable: true, ...init }));
  },
  mouseDown(target: EventTarget, init: MouseEventInit = {}) {
    return dispatch(target, new MouseEvent("mousedown", { bubbles: true, cancelable: true, ...init }));
  },
  keyDown(target: EventTarget, init: KeyboardEventInit = {}) {
    return dispatch(target, new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
  },
  change(target: HTMLElement, init: { target: { value: string } }) {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(target), "value")?.set;
    if (!setter) throw new Error("The field has no native value setter");
    let accepted = false;
    act(() => {
      setter.call(target, init.target.value);
      accepted = target.dispatchEvent(new Event("change", { bubbles: true }));
    });
    return accepted;
  },
  blur(target: EventTarget, init: FocusEventInit = {}) {
    // React's onBlur listens to the bubbling focusout event.
    dispatch(target, new FocusEvent("focusout", { bubbles: true, cancelable: false, ...init }));
    return dispatch(target, new FocusEvent("blur", { bubbles: false, cancelable: false, ...init }));
  },
};

type Text = string | RegExp;
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
function matches(value: string, expected: Text) {
  if (expected instanceof RegExp) { expected.lastIndex = 0; return expected.test(normalize(value)); }
  return normalize(value) === normalize(expected);
}
function all() { return [...document.body.querySelectorAll<HTMLElement>("*")]; }
function unique(elements: HTMLElement[], description: string): HTMLElement {
  if (elements.length !== 1) throw new Error(`Expected one ${description}, found ${elements.length}`);
  return elements[0]!;
}
function nonempty(elements: HTMLElement[], description: string) {
  if (!elements.length) throw new Error(`No ${description}`);
  return elements;
}
function optional(elements: HTMLElement[], description: string) {
  if (elements.length > 1) throw new Error(`Ambiguous ${description}`);
  return elements[0] ?? null;
}
function exposed(element: HTMLElement) {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (node.hidden || node.getAttribute("aria-hidden") === "true") return false;
    const style = getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden") return false;
  }
  return true;
}
function labelledBy(element: HTMLElement) {
  return element.getAttribute("aria-labelledby")?.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
}
function nameOf(element: HTMLElement) {
  return labelledBy(element) ?? element.getAttribute("aria-label")
    ?? (normalize(element.textContent ?? "") || element.getAttribute("title") || "");
}
function roles(role: "button" | "alert", options: { name?: Text } = {}) {
  return all().filter((element) => {
    const actual = element.getAttribute("role")?.split(/\s+/)[0] ?? (element.tagName === "BUTTON" ? "button" : undefined);
    return actual === role && exposed(element) && (options.name === undefined || matches(nameOf(element), options.name));
  });
}
function texts(text: Text) {
  // Text/test-id queries retain hidden and duplicate output from the real DOM.
  return all().filter((element) => !["SCRIPT", "STYLE"].includes(element.tagName) && matches(
    [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent ?? "").join(""), text,
  ));
}
function ids(id: string) { return all().filter((element) => element.getAttribute("data-testid") === id); }
export const screen = {
  getByRole(role: "button" | "alert", options: { name?: Text } = {}) { return unique(roles(role, options), `${role} named ${String(options.name)}`); },
  queryByRole(role: "button" | "alert", options: { name?: Text } = {}) { return optional(roles(role, options), `${role} named ${String(options.name)}`); },
  getByText(text: Text) { return unique(texts(text), `text ${String(text)}`); },
  getAllByText(text: Text) { return nonempty(texts(text), `text ${String(text)}`); },
  getByTestId(id: string) { return unique(ids(id), `test id ${id}`); },
  getAllByTestId(id: string) { return nonempty(ids(id), `test id ${id}`); },
  queryByTestId(id: string) { return optional(ids(id), `test id ${id}`); },
  getByLabelText(label: Text) {
    return unique(all().filter((element) => {
      const labels = (element as HTMLInputElement).labels;
      return (labels && [...labels].some((node) => matches(node.textContent ?? "", label)))
        || (element.hasAttribute("aria-label") && matches(element.getAttribute("aria-label")!, label))
        || (element.hasAttribute("aria-labelledby") && matches(labelledBy(element) ?? "", label));
    }), `field labelled ${String(label)}`);
  },
};
