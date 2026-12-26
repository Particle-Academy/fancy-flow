import { registerLlmClient, registerWorkflowResolver } from "../../src/registry/capabilities";
import { runFlow } from "../../src/runtime/run-flow";
import { importWorkflow } from "../../src/schema/workflow-schema";

export type GraphCaseInput = {
  schema: Parameters<typeof importWorkflow>[0];
  initialInputs?: Record<string, unknown>;
  workflows?: Record<string, Parameters<typeof importWorkflow>[0]>;
  routeChoice?: { port: string; reason: string };
};

/** Run the local source engine with deterministic, per-case offline hosts. */
export async function graphCase(input: GraphCaseInput): Promise<unknown> {
  const removeClient = registerLlmClient({
    chooseRoute: ({ routes }) => input.routeChoice ?? { port: routes[0].port, reason: "" },
  });
  const removeResolver = registerWorkflowResolver((name) => input.workflows?.[name]
    ? importWorkflow(input.workflows[name], { lenient: true }).graph
    : null);
  try {
    const graph = importWorkflow(input.schema, { lenient: true }).graph;
    const result = await runFlow(graph, {}, undefined, { initialInputs: input.initialInputs });
    return JSON.parse(JSON.stringify(result.ok
      ? { ok: true, outputs: result.outputs }
      : { ok: false, error: result.error }));
  } finally {
    removeResolver();
    removeClient();
  }
}
