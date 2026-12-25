/**
 * Every `example` on an expression field is one the engine can evaluate.
 *
 * People and agents copy an example verbatim. One the resolver cannot walk gives
 * the node `null` and reports nothing: in lab runs 1447, 2303 and 2308, three of
 * three agents copied `tool_use`'s object literal and sent the tool no arguments.
 */
import { describe, expect, it } from "vitest";
import { evaluateExpression } from "../src/expressions/expr";
import { BUILTIN_KIND_DATA } from "../src/registry/builtin-kinds";

interface Field {
  type: string;
  key: string;
  example?: string;
  fields?: Field[];
}

function examples(): [string, string][] {
  const found: [string, string][] = [];
  const walk = (fields: Field[], kind: string): void => {
    for (const field of fields) {
      if (field.type === "expression" && field.example !== undefined) found.push([`${kind}.${field.key}`, field.example]);
      walk(field.fields ?? [], kind);
    }
  };
  for (const kind of BUILTIN_KIND_DATA) walk((kind.configSchema ?? []) as unknown as Field[], kind.name.split("/").pop()!);
  return found;
}

const PAYLOAD = Object.fromEntries(
  ["active", "kind", "status", "users", "first", "user", "question", "message", "summary", "task"].map((key) => [key, "value"]),
);

describe("catalogue expression examples", () => {
  it.each(examples())("%s evaluates: %s", (_field, example) => {
    expect(() => evaluateExpression(example, { in: PAYLOAD }, { onUnresolved: "throw" })).not.toThrow();
  });

  it("finds the fields it claims to check", () => {
    expect(examples().map(([field]) => field)).toEqual(
      expect.arrayContaining(["tool_use.args", "transform.expression", "transform.value", "branch.condition"]),
    );
  });
});
