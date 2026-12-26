/**
 * The editor's chrome follows the kit's `--fancy-*` tokens, and with none set it
 * paints exactly what it painted before it read them.
 *
 * jsdom resolves neither nested custom properties nor color-mix(), so this file
 * does it: `var(--fancy-x, fallback)` is the token when a host sets it, else the
 * fallback, and `color-mix(in srgb, C p%, transparent)` is C at alpha p.
 */
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ReactFlowProvider } from "@xyflow/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { RegistryNode } from "../src/registry/RegistryNode";

type Tokens = Record<string, string>;

const src = resolve(__dirname, "../src");
const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, " ");
const css = strip(readFileSync(resolve(src, "styles.css"), "utf8"));

const readTokens = (value: string, tokens: Tokens) =>
  value.replace(/var\((--fancy-[\w-]+),\s*([^()]*)\)/g, (_, name: string, fallback: string) => tokens[name] ?? fallback.trim());

/** A colour as [r, g, b, alpha 0..255]. */
function rgba(value: string, tokens: Tokens = {}): number[] {
  const read = readTokens(value, tokens);
  const mix = /^color-mix\(in srgb, (#[0-9a-f]{6}) ([\d.]+)%, transparent\)$/.exec(read);
  const hex = mix ? mix[1]! : read;
  if (!/^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/.test(hex)) throw new Error(`not a colour: ${value}`);
  const [r, g, b, a = 255] = hex.slice(1).match(/../g)!.map((pair) => parseInt(pair, 16));
  return [r!, g!, b!, Math.round((mix ? Number(mix[2]) / 100 : 1) * a * 100) / 100];
}

/** Every value `property` is given, in source order. */
function valuesOf(property: string): string[] {
  return [...css.matchAll(new RegExp(`(?<![\\w-])${property}\\s*:\\s*([^;}]+)`, "g"))].map((m) => m[1]!.trim());
}

function pillTint(status: string): string {
  const body = new RegExp(`\\.ff-viewer__status--${status}\\s*\\{([^}]*)\\}`).exec(css)![1]!;
  return /background:\s*([^;]+);/.exec(body)![1]!.trim();
}

describe("FlowViewer's status pills", () => {
  const TINTS: [status: string, before: string, token: string][] = [
    ["ok", "#10b98122", "--fancy-p-success-500"],
    ["running", "#3b82f622", "--fancy-p-info-500"],
    ["failed", "#ef444422", "--fancy-p-danger-500"],
    ["skipped", "#71717a22", "--fancy-p-neutral-500"],
    ["pending", "#a855f722", "--fancy-p-accent-500"],
  ];

  test.each(TINTS)("the %s tint is identical with no token set", (status, before) => {
    expect(rgba(pillTint(status))).toEqual(rgba(before));
  });

  test.each(TINTS)("the %s tint changes when its token is set, at the same alpha", (status, _before, token) => {
    expect(rgba(pillTint(status), { [token]: "#010203" })).toEqual([1, 2, 3, 34]);
  });

  test("the pending text is identical with no token set, in light and both dark rules", () => {
    const values = valuesOf("--ff-private-viewer-status-pending");
    expect(values.map((value) => readTokens(value, {}))).toEqual(["#7e22ce", "#c084fc", "#c084fc"]);
  });

  test("the pending text changes when its token is set", () => {
    const tokens = { "--fancy-p-accent-700": "#010203", "--fancy-p-accent-400": "#040506" };
    const values = valuesOf("--ff-private-viewer-status-pending");
    expect(values.map((value) => readTokens(value, tokens))).toEqual(["#010203", "#040506", "#040506"]);
  });
});

describe.each(["--ff-warn", "--ff-default-warn"])("%s", (name) => {
  test("is identical with no token set, in light and both dark rules", () => {
    expect(valuesOf(name).map((value) => readTokens(value, {}))).toEqual(["#92400e", "#fb923c", "#fb923c"]);
  });

  test("changes when its token is set", () => {
    const tokens = { "--fancy-p-warning-800": "#010203", "--fancy-p-warning-400": "#040506" };
    expect(valuesOf(name).map((value) => readTokens(value, tokens))).toEqual(["#010203", "#040506", "#040506"]);
  });
});

describe("a node of an unregistered kind", () => {
  const props = { id: "n", type: "@acme/none", data: { kind: "@acme/none" } } as never;
  const html = renderToStaticMarkup(<ReactFlowProvider><RegistryNode {...(props as object as any)} /></ReactFlowProvider>);
  const style = /class="ff-node__header" style="([^"]*)"/.exec(html)![1]!;
  const read = (property: string, tokens: Tokens = {}) =>
    readTokens(new RegExp(`(?:^|;)${property}:([^;]+)`).exec(style)![1]!, tokens);

  test("its header is identical with no token set", () => {
    expect(read("background")).toBe("#71717a");
    expect(read("--ff-private-label-on")).toBe("#71717a");
  });

  test("a token changes the header, and the label is worked out from the same colour", () => {
    const tokens = { "--fancy-p-neutral-500": "#fafafa" };
    expect(read("background", tokens)).toBe("#fafafa");
    expect(read("--ff-private-label-on", tokens)).toBe("#fafafa");
  });
});

/**
 * Hex colours left in src/ outside a var() fallback, and why. The count is exact,
 * so a new literal fails here and a removed one has to be taken off the list.
 */
describe("no other fixed colour", () => {
  const DATA: Record<string, [count: number, why: string]> = {
    "components/nodes/ActionNode.tsx": [1, "node kind accent"],
    "components/nodes/DecisionNode.tsx": [1, "node kind accent"],
    "components/nodes/OutputNode.tsx": [1, "node kind accent"],
    "components/nodes/SubgraphNode.tsx": [1, "node kind accent"],
    "components/nodes/TriggerNode.tsx": [1, "node kind accent"],
    "components/nodes/NoteNode.tsx": [6, "the note colour a person picks, saved in the graph by name"],
    "connectors.ts": [17, "one accent per connector domain"],
    "registry/registry.ts": [10, "one accent per node category, returned to hosts as hex"],
    "ux.ts": [1, "node kind accent"],
    "mermaid/labels.ts": [1, "`#124;`, Mermaid's escape for a pipe"],
    "styles.css": [1, "`color(from #000 ...)` in an @supports test; nothing is painted"],
  };

  test("every literal is one of the known data colours", () => {
    const found: Record<string, number> = {};
    for (const entry of readdirSync(src, { recursive: true }) as string[]) {
      if (!/\.(css|tsx?)$/.test(entry)) continue;
      const text = strip(readFileSync(resolve(src, entry), "utf8"))
        .replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1")
        .replace(/var\(\s*--[\w-]+\s*,[^()]*\)/g, "");
      const count = (text.match(/(?<![\w&#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?!\w)/g) ?? []).length;
      if (count) found[entry.replaceAll("\\", "/")] = count;
    }
    expect(found).toEqual(Object.fromEntries(Object.entries(DATA).map(([file, [count]]) => [file, count])));
  });
});
