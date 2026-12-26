import { loadSuite, loadSuiteFrom } from "@particle-academy/fancy-conformance";
import { describe, expect, it } from "vitest";
import { graphCase, type GraphCaseInput } from "./support/graph-case";

const IDS = [
  "0043-router-object-routes", "0044-router-host-decision",
  "0045-subflow-unmapped-output", "0046-subflow-unmapped-stream", "0047-subflow-unmapped-both",
];
const root = process.env.FANCY_FLOW_ROUTING_CONFORMANCE_ROOT;
const suite = root ? loadSuiteFrom(root, "flow/graph-runs") : loadSuite("flow/graph-runs");
const rows = suite.cases.filter((row) => IDS.includes(row.id));

describe("shared routing host inputs", () => {
  it("requires all five authored rows without copying their expected values", () => {
    expect(rows.map((row) => row.id)).toEqual(IDS);
  });
  for (const row of rows) {
    it(row.id, async () => {
      expect(await graphCase(row.input as GraphCaseInput)).toEqual(row.expected);
    });
  }
  for (const row of rows.filter((row) => row.id.startsWith("0045-") || row.id.startsWith("0046-") || row.id.startsWith("0047-"))) {
    it(`${row.id}: removing workflows fails its shared answer`, async () => {
      const input = structuredClone(row.input) as GraphCaseInput;
      delete input.workflows;
      expect(await graphCase(input)).not.toEqual(row.expected);
    });
  }
  for (const fault of ["missing", "port", "reason"] as const) {
    it(`0044: a ${fault} routeChoice change fails its shared answer`, async () => {
      const row = rows.find((row) => row.id === "0044-router-host-decision");
      expect(row).toBeDefined();
      const input = structuredClone(row!.input) as GraphCaseInput;
      if (fault === "missing") delete input.routeChoice;
      else if (fault === "port") input.routeChoice!.port = "billing";
      else input.routeChoice!.reason = "altered host reason";
      expect(await graphCase(input)).not.toEqual(row!.expected);
    });
  }
});
