// @vitest-environment jsdom
/**
 * A light app on a computer that prefers dark: the whole editor is light.
 *
 * The canvas asked the app (`data-theme`, then `.dark`, then the computer). The
 * palette, the panel and the run feed beside it only had the stylesheet, and its
 * `prefers-color-scheme` rules knew one way out: a class the canvas puts on
 * itself. So the middle column was light and both side columns were dark.
 *
 * jsdom evaluates no `@media`, so these tests read the rules. The drawn colours
 * were checked in a browser with the computer's preference set to dark.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render } from "./react-dom";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { FlowEditor } from "../src/components/FlowEditor/FlowEditor";
import { registerBuiltinKinds } from "../src/registry/builtin";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= ResizeObserverStub;

const STYLES = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
const rootClass = (host: HTMLElement) => [...host.querySelector(".ff-editor")!.classList];

beforeEach(() => registerBuiltinKinds());
afterEach(cleanup);

describe("the computer's preference", () => {
  const selectors = [...STYLES.matchAll(/@media \(prefers-color-scheme: dark\) \{\s*([^{]+?)\s*\{/g)].map((match) => match[1]!);

  test("gives way to an app that says it is light, in every rule", () => {
    expect(selectors.length).toBeGreaterThanOrEqual(3);
    for (const selector of selectors) {
      expect(selector).toContain(`:not(:where([data-theme="light"], [data-theme="light"] *))`);
    }
  });

  test("the selectors leave out a light page and keep a page without a choice", () => {
    document.body.innerHTML = `<div data-theme="light"><i class="ff-palette"></i></div><p><i class="ff-palette"></i></p><i class="ff-palette" data-theme="light"></i>`;
    const hit = [...document.querySelectorAll(".ff-palette")].map((element) => element.matches(selectors[0]!));
    document.body.innerHTML = "";
    expect(hit).toEqual([false, true, false]);
  });
});

describe("a colour mode set on the canvas", () => {
  test("light and dark hold for the whole editor", () => {
    expect(rootClass(render(<FlowEditor canvasProps={{ colorMode: "light" }} />).container)).toContain("ff-canvas--light");
    cleanup();
    expect(rootClass(render(<FlowEditor canvasProps={{ colorMode: "dark" }} />).container)).toContain("dark");
  });

  test("unset and system leave the choice to the stylesheet", () => {
    for (const canvasProps of [undefined, { colorMode: "system" as const }]) {
      const classes = rootClass(render(<FlowEditor canvasProps={canvasProps} />).container);
      expect(classes).not.toContain("dark");
      expect(classes).not.toContain("ff-canvas--light");
      cleanup();
    }
  });
});
