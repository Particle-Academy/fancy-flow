import { registerBuiltinKindInternal } from "./registry";
import { humanFieldType, type HumanFieldType } from "../components/FlowEditor/human-fields";
import { llmRouterExecutor } from "./llm-router";
import { subflowExecutor, subflowPorts, DEFAULT_MAX_DEPTH } from "./subflow";
import {
  branchExecutor,
  forEachExecutor,
  logExecutor,
  manualTriggerExecutor,
  mergeExecutor,
  outputExecutor,
  switchCaseExecutor,
  transformExecutor,
  transformPath,
  variableExecutor,
} from "./logic";
import { terminalAwaitExecutor, terminalRunExecutor, terminalSendExecutor } from "./terminal-nodes";
import type { PortDescriptor } from "../types";
import type { ConfigField, NodeKindDefinition } from "./types";

/**
 * Built-in agentic node kit — schema + UI for every kind, and an executor for
 * the ones that need nothing from the host.
 *
 * **MOST kinds ship no executor, not all of them.** This comment used to say
 * "every kind ships with schema + UI but NO executor", and that was false for
 * nine of the thirty-one — including `branch` and `transform`, which are
 * exactly the ones a host is most likely to hand-write after reading it. A
 * wrong comment on a library's front door is worse than no comment: it is
 * confidently actionable, and the action it prompts is wasted work.
 *
 * The fourteen that DO carry one are the ones needing nothing from the host:
 * `subflow`, `branch`, `for_each`, `merge`, `transform`, `llm_router`,
 * `terminal_run`, `terminal_send`, `terminal_await`, and — added once the
 * omission was noticed — `manual_trigger`, `output`, `log`, `variable` and
 * `switch_case`.
 *
 * The rest are left to the host because they need a decision only the host can
 * make: where memory, data, network and AI calls actually go. That is a choice
 * this runtime makes for being a BROWSER library rather than a property of the
 * contract — the PHP and Python twins ship ~25 and take those decisions by
 * injection instead (`ExecutorDeps` carries the notifier, store, llm, http).
 *
 * `wait`, `user_input` and `human_approval` stay host-wired even though they
 * look pure. Each HALTS a run, and how a run halts — a durable pause, a sleep,
 * a queue re-drive — is the host's architecture, not a default anyone can pick
 * on its behalf.
 */

/**
 * What each `user_input` control actually resolves to, in the vocabulary
 * `OutputField.type` uses.
 *
 * Date / time controls are strings deliberately — the form resolves the input's
 * `value`, which is an ISO-ish string, not a `Date`. Claiming otherwise here
 * would make the picker lie in the other direction.
 */
const HUMAN_FIELD_OUTPUT_TYPE: Record<HumanFieldType, "string" | "number" | "boolean"> = {
  text: "string",
  textarea: "string",
  select: "string",
  date: "string",
  datetime: "string",
  time: "string",
  email: "string",
  url: "string",
  tel: "string",
  password: "string",
  number: "number",
  switch: "boolean",
};

/**
 * Ports for `switch_case`, derived from its `cases` map (match value → port).
 *
 * Several match values may route to the same port, so ports are de-duplicated
 * and labelled with every value that reaches them ("a|c"). `default` is always
 * present — unmatched input has to land somewhere.
 */
function casePorts(cases: unknown): PortDescriptor[] {
  const byPort = new Map<string, string[]>();
  if (cases && typeof cases === "object" && !Array.isArray(cases)) {
    for (const [match, port] of Object.entries(cases as Record<string, unknown>)) {
      if (typeof port !== "string" || port === "" || port === "default") continue;
      const matches = byPort.get(port) ?? [];
      matches.push(match);
      byPort.set(port, matches);
    }
  }
  const ports: PortDescriptor[] = [...byPort].map(([id, matches]) => ({
    id,
    label: matches.join("|"),
  }));
  return [...ports, { id: "default", label: "default" }];
}

/**
 * Ports for `llm_branch`, derived from its `routes` list. Blank and duplicate
 * port names are dropped so a half-typed route can't collide with a real one.
 */
function routePorts(routes: unknown, fallback?: unknown): PortDescriptor[] {
  const ports: PortDescriptor[] = [];
  const seen = new Set<string>();
  if (Array.isArray(routes)) {
    for (const route of routes) {
      const id = (route as any)?.port;
      if (typeof id !== "string" || id.trim() === "" || seen.has(id)) continue;
      seen.add(id);
      ports.push({ id, label: id });
    }
  }
  if (fallback !== false && !seen.has("fallback")) {
    ports.push({ id: "fallback", label: "fallback" });
  }
  if (ports.length === 0) ports.push({ id: "out" });
  return ports;
}

const HTTP_METHODS: ConfigField[] = [
  { type: "select", key: "method", label: "Method", options: [
    { value: "GET", label: "GET" },
    { value: "POST", label: "POST" },
    { value: "PUT", label: "PUT" },
    { value: "PATCH", label: "PATCH" },
    { value: "DELETE", label: "DELETE" },
  ], default: "GET", required: true },
];

const KINDS: NodeKindDefinition[] = [
  // ───────────── Triggers ─────────────
  {
    name: "@particle-academy/manual_trigger",
    executor: manualTriggerExecutor,
    // Returns the raw inputs MAP, not the `in` port -- flat at an entry
    // point, port-keyed the moment the node has an inbound edge.
    emits: "input-map-merged",
    aliases: ["manual_trigger", "@fancy/manual_trigger"],
    category: "trigger",
    label: "Manual",
    description: "Entry point fired when the user clicks Run.",
    icon: "⚡",
    inputs: [],
    outputs: [{ id: "out" }],
  },
  {
    name: "@particle-academy/webhook_trigger",
    aliases: ["webhook_trigger", "@fancy/webhook_trigger"],
    category: "trigger",
    label: "Webhook",
    description: "Triggered by an inbound HTTP request to a host-provided URL.",
    icon: "📡",
    inputs: [],
    outputs: [{ id: "out", label: "payload" }],
    configSchema: [
      { type: "text", key: "path", label: "Path", placeholder: "/hooks/my-flow", required: true },
      { type: "select", key: "method", label: "Method", options: [
        { value: "POST", label: "POST" }, { value: "GET", label: "GET" },
      ], default: "POST" },
      { type: "credential", key: "secret", label: "Verifying secret", credentialType: "webhook_secret" },
    ],
  },
  {
    name: "@particle-academy/schedule_trigger",
    outputShape: [
      { path: "cron", type: "string" as const, description: "The cron expression that fired." },
      { path: "timezone", type: "string" as const, description: "The timezone it was evaluated in." },
    ],
    // Merges $ctx->inputs ITSELF beside cron/timezone -- the MAP, whose
    // shape depends on position, not each port's payload the way `merge` does.
    emits: "input-map-merged",
    aliases: ["schedule_trigger", "@fancy/schedule_trigger"],
    category: "trigger",
    label: "Schedule",
    description: "Fires on a cron schedule (host-implemented).",
    icon: "⏱",
    inputs: [],
    outputs: [{ id: "out" }],
    configSchema: [
      { type: "text", key: "cron", label: "Cron", placeholder: "*/5 * * * *", required: true,
        description: "Standard 5-field cron expression." },
      { type: "text", key: "timezone", label: "Timezone", placeholder: "UTC", default: "UTC" },
    ],
  },
  {
    name: "@particle-academy/user_input",
    // The keys an author declared on THIS node — the case a static list cannot
    // express, and the one issue #5 named.
    //
    // The TYPE comes from the same normalizer the form renders with, so the
    // variable picker agrees with what the run actually resolves. It used to say
    // `string` for every field, which was wrong the moment a field was a number
    // or a switch — the picker told an author `{{ $json.age }}` was text while
    // the form handed the next node a number.
    outputShape: (config: { fields?: Array<{ key?: string; label?: string; type?: unknown }> }) =>
      (config.fields ?? [])
        .filter((f) => typeof f.key === "string" && f.key !== "")
        .map((f) => ({
          path: f.key as string,
          type: HUMAN_FIELD_OUTPUT_TYPE[humanFieldType(f.type)],
          description: f.label,
        })),
    aliases: ["user_input", "@fancy/user_input"],
    pausesForHuman: "input",
    category: "human",
    label: "User Input",
    description: "Pause the flow until the user submits the configured form.",
    icon: "✎",
    inputs: [{ id: "in" }],
    outputs: [{ id: "out", label: "values" }],
    configSchema: [
      { type: "text", key: "title", label: "Form title", default: "Need your input" },
      {
        type: "repeater",
        key: "fields",
        label: "Fields",
        description: "The form the run pauses on.",
        titleKey: "label",
        addLabel: "Add field",
        minItems: 1,
        fields: [
          { type: "text", key: "key", label: "Key", required: true, placeholder: "answer" },
          { type: "text", key: "label", label: "Label", required: true, placeholder: "Your answer" },
          {
            type: "select", key: "type", label: "Type", default: "text",
            // Every control `HumanPrompt` can render. A type the form supports
            // but the panel cannot select is reachable only by hand-editing the
            // workflow JSON — which is the audience this panel exists for.
            options: [
              { value: "text", label: "Text" },
              { value: "textarea", label: "Long text" },
              { value: "number", label: "Number" },
              { value: "select", label: "Select" },
              { value: "switch", label: "Switch (yes / no)" },
              { value: "date", label: "Date" },
              { value: "datetime", label: "Date + time" },
              { value: "time", label: "Time" },
              { value: "email", label: "Email" },
              { value: "url", label: "URL" },
              { value: "tel", label: "Phone" },
              { value: "password", label: "Password" },
            ],
          },
          {
            // Without this a panel-authored select had nothing to choose from,
            // so it rendered an empty dropdown — the type was declarable and
            // unusable in the same breath.
            type: "keyvalue",
            key: "options",
            label: "Choices",
            description: "Select fields only. Left is the value the flow receives, right is what the person sees.",
            keyLabel: "Value",
            valueLabel: "Label",
            keyPlaceholder: "small",
            valuePlaceholder: "Small",
            addLabel: "Add choice",
          },
          { type: "switch", key: "required", label: "Required", default: false },
        ],
        default: [{ key: "answer", label: "Your answer", type: "textarea", required: true }],
      },
    ],
  },

  {
    name: "@particle-academy/rich_user_input",
    aliases: ["rich_user_input", "@fancy/rich_user_input"],
    pausesForHuman: "input",
    category: "human",
    label: "Rich User Input",
    description: "Pause the flow on a fully authored page — content, required reading, multi-section forms.",
    icon: "▤",
    inputs: [{ id: "in" }],
    outputs: [{ id: "out", label: "values" }],
    configSchema: [
      { type: "text", key: "title", label: "Step title", default: "Please review" },
      {
        type: "document",
        key: "document",
        label: "Page content",
        documentType: "stages",
        description: "Authored with the host's document editor (fancy-cms Stages).",
      },
      { type: "switch", key: "requireConfirm", label: "Require explicit confirmation", default: true },
      { type: "text", key: "submitLabel", label: "Submit button", default: "Continue" },
    ],
  },

  {
    name: "@particle-academy/subflow",
    aliases: ["subflow", "@fancy/subflow"],
    category: "logic",
    label: "SubFlow",
    description: "Run another workflow and bring its result — or its live progress — back into this one.",
    icon: "⧉",
    inputs: [{ id: "in" }],
    // The stream port only exists when something actually streams.
    outputs: (config: any) => subflowPorts(config ?? {}),
    // Core, not marketplace: it runs a child graph through this same engine and
    // needs nothing from outside except where workflows live.
    executor: subflowExecutor,
    configSchema: [
      { type: "text", key: "workflow", label: "Workflow", required: true,
        placeholder: "onboarding-v2",
        description: "Reference resolved by the host's registerWorkflowResolver()." },
      { type: "number", key: "version", label: "Pin to version",
        description: "Optional. Leave blank to always run the child's current version. Pinning fails the run loudly if the child has moved on — without it, someone edits the child and this flow silently runs different logic." },
      {
        type: "select", key: "mode", label: "Return", default: "output",
        options: [
          { value: "output", label: "Output when it finishes" },
          { value: "stream", label: "Stream progress as it runs" },
          { value: "both", label: "Both — stream, then output" },
        ],
        description: "Streaming adds a second port so a parent can show progress instead of a spinner.",
      },
      { type: "keyvalue", key: "inputs", label: "Input mapping",
        description: "Values handed to the child's entry points. Omit to pass this node's inputs straight through.",
        keyLabel: "Name", valueLabel: "Value", addLabel: "Add input" },
      { type: "number", key: "maxDepth", label: "Max nesting depth", default: DEFAULT_MAX_DEPTH, min: 1, max: 32,
        description: "Guards against a workflow referencing itself." },
    ],
  },

  // ───────────── Logic ─────────────
  {
    name: "@particle-academy/branch",
    // returns its input on the chosen port
    emits: "input",
    aliases: ["branch", "@fancy/branch"],
    // Pure logic: no I/O to choose, so a default is safe. A host
    // executor still wins -- pickExecutor consults the registry first.
    executor: branchExecutor,
    category: "logic",
    label: "Branch",
    description: "Multi-way branch on a condition or value.",
    icon: "◇",
    inputs: [{ id: "in" }],
    outputs: [{ id: "true", label: "true" }, { id: "false", label: "false" }],
    configSchema: [
      {
        type: "select", key: "match", label: "Match", default: "all",
        options: [
          { value: "all", label: "All conditions (AND)" },
          { value: "any", label: "Any condition (OR)" },
        ],
      },
      {
        type: "repeater",
        key: "conditions",
        label: "Conditions",
        description: "Routes to `true` when these match, otherwise `false`.",
        titleKey: "left",
        addLabel: "Add condition",
        minItems: 1,
        fields: [
          { type: "expression", key: "left", label: "Value", example: "{{ $json.status }}", required: true },
          {
            type: "select", key: "operator", label: "Is", default: "eq",
            options: [
              { value: "eq", label: "equal to" },
              { value: "neq", label: "not equal to" },
              { value: "contains", label: "contains" },
              { value: "not_contains", label: "does not contain" },
              { value: "gt", label: "greater than" },
              { value: "gte", label: "greater than or equal to" },
              { value: "lt", label: "less than" },
              { value: "lte", label: "less than or equal to" },
              { value: "truthy", label: "true" },
              { value: "falsy", label: "false" },
              { value: "empty", label: "empty" },
              { value: "not_empty", label: "not empty" },
            ],
          },
          { type: "text", key: "right", label: "Compared to", placeholder: "active" },
        ],
        default: [{ left: "", operator: "eq", right: "" }],
      },
      {
        type: "expression",
        key: "condition",
        label: "Raw expression (advanced)",
        example: "{{ $json.active }}",
        description: "One {{ path }} whose truthiness decides the branch; operators are not evaluated, so compute the value in an earlier step. Overrides the conditions above when set. String values must be {{ }}-wrapped expressions; bare strings and unclosed templates abort the run.",
      },
    ],
  },
  {
    name: "@particle-academy/switch_case",
    executor: switchCaseExecutor,
    // returns its input on the chosen port
    emits: "input",
    aliases: ["switch_case", "@fancy/switch_case"],
    category: "logic",
    label: "Switch",
    description: "Route to one of N labelled outputs based on a key.",
    icon: "⤳",
    inputs: [{ id: "in" }],
    // Ports ARE the config: every distinct port a case routes to becomes an
    // output handle, plus the always-present `default`. Editing the cases map
    // moves the ports on the canvas and the ports the runtime activates.
    outputs: (config: any) => casePorts(config?.cases),
    configSchema: [
      { type: "expression", key: "value", label: "Switch on", description: "String values must be {{ }}-wrapped expressions; bare strings and unclosed templates abort the run.", example: "{{ $json.kind }}", required: true },
      {
        type: "keyvalue",
        key: "cases",
        label: "Cases",
        description: "Match value → output port. Unmatched input takes `default`.",
        keyLabel: "When value is",
        valueLabel: "Route to port",
        keyPlaceholder: "a",
        valuePlaceholder: "case_a",
        addLabel: "Add case",
        default: { a: "case_a", b: "case_b" },
      },
    ],
  },
  {
    name: "@particle-academy/for_each",
    outputShape: [
      { path: "items", type: "array" },
      // `results` and `failures` are the WIRED shape -- what a lane produces
      // when the `item` port is connected. Declared unconditionally because a
      // declaration describes the kind, not one graph's use of it, and because
      // the shared table requires them: fancy-conformance 0.30.0 added
      // `results` and 0.31.0 added `failures`, both BREAKING, both so that a
      // runtime which has not implemented iteration fails here rather than
      // reporting surface parity it does not have.
      {
        path: "results",
        type: "array",
        description:
          "One entry per item, in item order: that iteration's node outputs keyed by node id, so a lane " +
          "node's field is `results.0.<node-id>.<field>` (e.g. `{{ in.results.0.score-1.total }}`). " +
          "A failed item's entry is null; its error is in `failures`.",
      },
      { path: "failures", type: "array" },
      { path: "count", type: "number" },
    ],
    aliases: ["for_each", "@fancy/for_each"],
    // Pure logic: no I/O to choose, so a default is safe. A host
    // executor still wins -- pickExecutor consults the registry first.
    executor: forEachExecutor,
    category: "logic",
    label: "For Each",
    description: "Wire `item` to a lane and it runs once per item, aggregating `results` and `failures` on `done`. Each `results` entry is that iteration's node outputs keyed by node id (`results.0.<node-id>.<field>`), and null for a failed item. Leave `item` unwired (or set `mode: collect`) and it just publishes the list and its size -- one node, one checkpoint.",
    icon: "↻",
    inputs: [{ id: "in" }],
    outputs: [{ id: "item", label: "item" }, { id: "done", label: "done" }],
    configSchema: [
      { type: "expression", key: "source", label: "List", example: "{{ $json.users }}", required: true },
      { type: "number", key: "concurrency", label: "Concurrency", default: 1, min: 1, max: 50 },
    ],
  },
  {
    name: "@particle-academy/merge",
    // `merge` mode unions every object input at the TOP level; `concat` builds
    // a list instead, whose elements are not addressable as fields. So concat
    // declares NOTHING rather than an empty list -- `[]` would claim "emits no
    // fields" of a kind that emits a list, which is false and refuses every
    // reference.
    emits: (config: { mode?: string }) =>
      (config?.mode ?? "merge") === "concat" ? null : ("inputs-merged" as const),
    aliases: ["merge", "@fancy/merge"],
    // Pure logic: no I/O to choose, so a default is safe. A host
    // executor still wins -- pickExecutor consults the registry first.
    executor: mergeExecutor,
    category: "logic",
    label: "Merge",
    description: "Combine multiple inputs into one object or array.",
    icon: "⊕",
    inputs: [{ id: "a" }, { id: "b" }],
    outputs: [{ id: "out" }],
    configSchema: [
      { type: "select", key: "mode", label: "Mode", default: "merge",
        options: [{ value: "merge", label: "Object merge" }, { value: "concat", label: "Array concat" }] },
    ],
  },
  {
    name: "@particle-academy/wait",
    outputShape: [
      { path: "waited", type: "string" as const, description: "Which wait mode ran." },
      { path: "duration", type: "number" as const, description: "How long it waited." },
      { path: "input", type: "unknown" as const, description: "The value that arrived, carried forward." },
    ],
    aliases: ["wait", "@fancy/wait"],
    category: "logic",
    label: "Wait",
    description: "Sleep or wait for an external event.",
    icon: "⏸",
    configSchema: [
      { type: "select", key: "mode", label: "Mode", default: "duration",
        options: [{ value: "duration", label: "Duration" }, { value: "until", label: "Until timestamp" }, { value: "event", label: "External event" }] },
      { type: "text", key: "duration", label: "Duration", placeholder: "5s, 10m, 1h", description: "Used when mode = duration." },
    ],
  },
  {
    name: "@particle-academy/transform",
    // Three outputs, chosen by the same `transformPath` the executor runs: the
    // expression's shape, a freshly built object (no relation -- under-claiming
    // is free), or the input untouched. So the RELATION is config-dependent.
    emits: (config: Record<string, unknown>) => {
      const path = transformPath(config ?? {});
      if (path === "expression") return "expression:expression" as const;
      return path === "input" ? ("input" as const) : null;
    },
    aliases: ["transform", "@fancy/transform"],
    // Pure logic: no I/O to choose, so a default is safe. A host
    // executor still wins -- pickExecutor consults the registry first.
    executor: transformExecutor,
    category: "logic",
    label: "Transform",
    description: "Reshape data with an expression.",
    icon: "ƒ",
    configSchema: [
      {
        type: "select", key: "mode", label: "Build the output", default: "fields",
        options: [
          { value: "fields", label: "Field by field" },
          { value: "expression", label: "One expression" },
        ],
      },
      {
        type: "repeater",
        key: "fields",
        label: "Output fields",
        description: "Each row becomes a key on the result.",
        titleKey: "key",
        addLabel: "Add field",
        // The default row is blank and the executor skips a row with no key,
        // so an untouched row is a placeholder, not an error.
        skipBlankRows: true,
        fields: [
          { type: "text", key: "key", label: "Key", required: true, placeholder: "name" },
          { type: "expression", key: "value", label: "Value", example: "{{ $json.first }}", required: true },
        ],
        default: [{ key: "", value: "" }],
      },
      {
        type: "expression",
        key: "expression",
        label: "Expression (advanced)",
        example: "{{ $json.user }}",
        description: "Used when the mode above is set to one expression. It is one {{ path }}: object literals and operators are not evaluated. To build an object, use the fields mode.",
      },
    ],
  },

  // ───────────── Data ─────────────
  {
    name: "@particle-academy/memory_store",
    aliases: ["memory_store", "@fancy/memory_store"],
    category: "data",
    label: "Memory Store",
    description: "Read or write per-conversation memory.",
    icon: "🧠",
    configSchema: [
      { type: "select", key: "operation", label: "Operation", required: true, default: "read",
        options: [{ value: "read", label: "Read" }, { value: "write", label: "Write" }, { value: "append", label: "Append" }] },
      { type: "text", key: "key", label: "Key", placeholder: "user.preferences", required: true },
      { type: "expression", key: "value", label: "Value (write/append only)", example: "{{ $json }}" },
      { type: "credential", key: "store", label: "Memory store", credentialType: "memory_store" },
    ],
  },
  {
    name: "@particle-academy/data_store",
    aliases: ["data_store", "@fancy/data_store"],
    category: "data",
    label: "Data Store",
    description: "Key-value or table read/write against a host store.",
    icon: "🗃",
    configSchema: [
      { type: "select", key: "operation", label: "Operation", required: true, default: "get",
        options: [
          { value: "get", label: "Get" }, { value: "set", label: "Set" }, { value: "delete", label: "Delete" },
          { value: "query", label: "Query" }, { value: "list", label: "List" },
        ] },
      { type: "text", key: "table", label: "Table / collection", required: true },
      { type: "text", key: "key", label: "Key" },
      { type: "keyvalue", key: "where", label: "Where",
        description: "Field/value pairs to match. For query and list operations.",
        keyLabel: "Field", valueLabel: "Equals", addLabel: "Add filter" },
      { type: "expression", key: "value", label: "Value (set only)", example: "{{ $json }}" },
      { type: "credential", key: "store", label: "Data store", credentialType: "data_store" },
    ],
  },
  {
    name: "@particle-academy/variable",
    executor: variableExecutor,
    // evaluates the expression in config.value
    emits: "expression:value",
    aliases: ["variable", "@fancy/variable"],
    category: "data",
    label: "Variable",
    description: "Workflow-scoped value used by other nodes.",
    icon: "𝓍",
    configSchema: [
      { type: "text", key: "name", label: "Name", required: true },
      { type: "expression", key: "value", label: "Value", required: true },
    ],
  },

  // ───────────── AI ─────────────
  {
    name: "@particle-academy/llm_call",
    // LlmClient::complete() -> array{text:string,data?:mixed,usage?:array,raw?:mixed}
    //
    // A FUNCTION of config, because `data` exists only when this node was asked
    // for a schema. Declaring it statically would offer `{{ $json.data }}` on
    // every llm_call in the kit, including the ones that emit nothing of the
    // sort — and a suggestion that resolves to null at runtime is worse than no
    // suggestion, since the picker is exactly what gave the author confidence.
    outputShape: (config: { response_schema?: unknown }) => {
      const asked =
        config?.response_schema != null &&
        config.response_schema !== "" &&
        !(Array.isArray(config.response_schema) && config.response_schema.length === 0);

      return [
        { path: "text", type: "string" as const, description: "The model's completion." },
        ...(asked
          ? [{ path: "data", type: "unknown" as const, description: "The parsed, schema-checked result." }]
          : []),
        { path: "usage", type: "object" as const, description: "Token counts, when the provider reports them." },
        { path: "raw", type: "unknown" as const, description: "The provider's untouched response." },
      ];
    },
    aliases: ["llm_call", "@fancy/llm_call"],
    category: "ai",
    label: "LLM Call",
    description: "Send a prompt + context to a model and receive a response.",
    icon: "✦",
    configSchema: [
      { type: "select", key: "provider", label: "Provider", default: "anthropic",
        options: [
          { value: "anthropic", label: "Anthropic" },
          { value: "openai", label: "OpenAI" },
          { value: "custom", label: "Custom" },
        ] },
      { type: "text", key: "model", label: "Model", placeholder: "claude-sonnet-5-5", required: true },
      { type: "textarea", key: "system", label: "System prompt", rows: 4 },
      { type: "expression", key: "prompt", label: "User prompt", example: "{{ $json.question }}", required: true },
      // No default: a sampling parameter is sent only when the author sets one.
      // Current Anthropic models reject a request that sets `temperature`.
      { type: "number", key: "temperature", label: "Temperature", min: 0, max: 2, step: 0.1 },
      { type: "number", key: "max_tokens", label: "Max tokens", min: 1, max: 8192, default: 1024 },
      {
        type: "repeater", key: "tools", label: "Tools",
        description: "Tools the model may call.",
        titleKey: "name", addLabel: "Add tool",
        fields: [
          { type: "text", key: "name", label: "Name", required: true, placeholder: "search_index" },
          { type: "text", key: "description", label: "When to use it" },
          { type: "json", key: "input_schema", label: "Input schema",
            description: "JSON Schema for the tool's arguments." },
        ],
      },
      {
        type: "json", key: "response_schema", label: "Response schema",
        description:
          "Optional JSON Schema. When set, the runtime asks the provider for schema-valid JSON " +
          "and the node emits the parsed value as `data` — reference it as {{ $json.data }}. " +
          "A response that cannot be parsed or does not match FAILS the node rather than " +
          "passing an empty value downstream.",
      },
      { type: "credential", key: "credential", label: "API credential", credentialType: "llm_credential" },
    ],
  },
  {
    name: "@particle-academy/llm_router",
    outputShape: [
      { path: "route", type: "string" as const, description: "The port the model chose." },
      { path: "reason", type: "string" as const, description: "Why the model chose it." },
      { path: "input", type: "unknown" as const, description: "The value that arrived, carried forward." },
    ],
    // Every id this node has ever shipped under keeps resolving — MOIC's saved
    // flows carry the bare `llm_branch`.
    aliases: ["llm_router", "llm_branch", "@fancy/llm_branch", "@fancy/llm_router"],
    category: "ai",
    label: "LLM Router",
    description: "Let a model choose which route the flow takes.",
    icon: "✧",
    inputs: [{ id: "in" }],
    // Each declared route is a port. The executor returns `{ __port: id }`
    // (or `Port.only(id)` on the PHP runtime) to pick one.
    outputs: (config: any) => routePorts(config?.routes, config?.fallback),
    // A shuttle, not an engine: it carries the routes out to whatever LLM
    // client the host registered and carries the choice back. No provider SDK
    // reaches core, so this stays a builtin without adding a dependency.
    executor: llmRouterExecutor,
    configSchema: [
      { type: "textarea", key: "system", label: "System prompt", rows: 3,
        description: "Optional framing for the routing decision." },
      { type: "expression", key: "prompt", label: "What to route on",
        example: "{{ $json.message }}", required: true },
      {
        type: "repeater",
        key: "routes",
        label: "Routes",
        description: "The model picks exactly one. Descriptions are what it chooses between — make them distinct.",
        titleKey: "port",
        addLabel: "Add route",
        minItems: 2,
        fields: [
          { type: "text", key: "port", label: "Port", required: true, placeholder: "billing" },
          { type: "text", key: "description", label: "When to choose it", required: true,
            placeholder: "The user is asking about an invoice, refund, or payment." },
        ],
        default: [
          { port: "a", description: "Describe when the model should pick this route." },
          { port: "b", description: "Describe when the model should pick this route." },
        ],
      },
      { type: "select", key: "provider", label: "Provider", default: "anthropic",
        options: [
          { value: "anthropic", label: "Anthropic" },
          { value: "openai", label: "OpenAI" },
          { value: "custom", label: "Custom" },
        ] },
      { type: "text", key: "model", label: "Model", placeholder: "claude-sonnet-5-5" },
      { type: "switch", key: "fallback", label: "Add a `fallback` port", default: true,
        description: "Where the flow goes if the model returns no usable route." },
      { type: "credential", key: "credential", label: "API credential", credentialType: "llm_credential" },
    ],
  },
  {
    name: "@particle-academy/tool_use",
    aliases: ["tool_use", "@fancy/tool_use"],
    category: "ai",
    label: "Tool Use",
    description: "Hand control to a host-registered tool by name.",
    icon: "🛠",
    configSchema: [
      { type: "text", key: "tool", label: "Tool name", placeholder: "search_index", required: true },
      { type: "expression", key: "args", label: "Arguments", example: "{{ $json }}", description: "One {{ path }} to an object holding the arguments. Object literals are not evaluated: build the object in a transform step (fields mode) first, then point here." },
    ],
  },
  {
    name: "@particle-academy/embed_search",
    outputShape: [
      { path: "query", type: "string" },
      { path: "matches", type: "array", description: "Ranked results from the vector store." },
    ],
    aliases: ["embed_search", "@fancy/embed_search"],
    category: "ai",
    label: "Embed & Search",
    description: "Embed a query and search a vector store.",
    icon: "✺",
    configSchema: [
      { type: "expression", key: "query", label: "Query", required: true, example: "{{ $json.question }}" },
      { type: "number", key: "topK", label: "Top K", default: 5, min: 1, max: 50 },
      { type: "credential", key: "vectorStore", label: "Vector store", credentialType: "vector_store" },
    ],
  },

  // ───────────── IO ─────────────
  {
    name: "@particle-academy/api_request",
    // HttpClient::send() -> array{status:int,headers:array,body:mixed}
    outputShape: [
      { path: "status", type: "number", description: "HTTP status code." },
      { path: "headers", type: "object" },
      { path: "body", type: "unknown", description: "Decoded JSON when the response is JSON, otherwise the raw body." },
    ],
    aliases: ["api_request", "@fancy/api_request"],
    category: "io",
    label: "API Request",
    description: "HTTP request to any URL.",
    icon: "↔",
    configSchema: [
      ...HTTP_METHODS,
      { type: "text", key: "url", label: "URL", placeholder: "https://api.example.com/...", required: true },
      { type: "keyvalue", key: "headers", label: "Headers",
        keyLabel: "Header", valueLabel: "Value",
        keyPlaceholder: "content-type", valuePlaceholder: "application/json",
        addLabel: "Add header",
        default: { "content-type": "application/json" } },
      { type: "json", key: "body", label: "Body" },
      { type: "credential", key: "auth", label: "Auth", credentialType: "api_credential" },
    ],
  },
  {
    name: "@particle-academy/webhook_out",
    outputShape: [
      { path: "sent", type: "boolean" as const, description: "True once the request was made." },
      { path: "status", type: "number" as const, description: "HTTP status, when the transport reported one." },
      { path: "response", type: "unknown" as const, description: "The response body, when there was one." },
    ],
    aliases: ["webhook_out", "@fancy/webhook_out"],
    category: "io",
    label: "Send Webhook",
    description: "POST a payload to a configured URL.",
    icon: "↗",
    configSchema: [
      { type: "text", key: "url", label: "URL", required: true },
      { type: "keyvalue", key: "headers", label: "Headers",
        keyLabel: "Header", valueLabel: "Value", addLabel: "Add header" },
      { type: "expression", key: "payload", label: "Payload", required: true, example: "{{ $json }}" },
    ],
  },

  // ───────────── Human ─────────────
  {
    name: "@particle-academy/human_approval",
    // returns its input on approved/denied
    emits: "input",
    aliases: ["human_approval", "@fancy/human_approval"],
    pausesForHuman: "approval",
    category: "human",
    label: "Human Approval",
    description: "Pause until a human approves or denies.",
    icon: "✓",
    inputs: [{ id: "in" }],
    outputs: [{ id: "approved", label: "approved" }, { id: "denied", label: "denied" }],
    configSchema: [
      { type: "text", key: "title", label: "Approval title", default: "Approve action" },
      { type: "textarea", key: "description", label: "Description for approver", rows: 3 },
      { type: "credential", key: "channel", label: "Notify channel", credentialType: "notify_channel" },
    ],
  },
  {
    name: "@particle-academy/notify",
    outputShape: [
      { path: "sent", type: "boolean" as const, description: "True once the message was handed to the channel." },
      { path: "channel", type: "string" as const, description: "The channel it went to." },
      { path: "to", type: "string" as const, description: "The recipient." },
      { path: "message", type: "string" as const, description: "The rendered message." },
    ],
    aliases: ["notify", "@fancy/notify"],
    category: "human",
    label: "Notify",
    description: "Send a message via Slack / email / SMS / etc.",
    icon: "🔔",
    configSchema: [
      { type: "select", key: "channel", label: "Channel", default: "slack",
        options: [
          { value: "slack", label: "Slack" }, { value: "email", label: "Email" },
          { value: "sms", label: "SMS" }, { value: "discord", label: "Discord" },
        ] },
      { type: "text", key: "to", label: "To", required: true },
      { type: "expression", key: "message", label: "Message", required: true, example: "{{ $json.summary }}" },
    ],
  },

  // ───────────── Output ─────────────
  {
    name: "@particle-academy/output",
    executor: outputExecutor,
    // returns its input unchanged
    emits: "input",
    aliases: ["output", "@fancy/output"],
    category: "output",
    label: "Output",
    description: "Terminal node — captures the workflow's result.",
    icon: "●",
    inputs: [{ id: "in" }],
    outputs: [],
  },
  {
    name: "@particle-academy/log",
    executor: logExecutor,
    outputShape: [
      { path: "logged", type: "string" as const, description: "The message that was written." },
      { path: "level", type: "string" as const, description: "The level it was written at." },
    ],
    aliases: ["log", "@fancy/log"],
    category: "output",
    label: "Log",
    description: "Send to the run feed.",
    icon: "≡",
    inputs: [{ id: "in" }],
    outputs: [],
    configSchema: [
      { type: "select", key: "level", label: "Level", default: "info",
        options: [{ value: "info", label: "info" }, { value: "warn", label: "warn" }, { value: "error", label: "error" }] },
      { type: "expression", key: "message", label: "Message", required: true, example: "{{ $json }}" },
    ],
  },
  {
    // Swimlane — a portless, resizable container. Child nodes are parented into
    // it; it never runs (the runtime skips the `layout` category). Uses its own
    // renderer (LaneNode) instead of the default card.
    name: "@particle-academy/lane",
    aliases: ["lane", "@fancy/lane"],
    category: "layout",
    label: "Lane",
    description: "A resizable swimlane — drop nodes into it to group them.",
    icon: "▤",
    inputs: [],
    outputs: [],
    configSchema: [
      { type: "text", key: "title", label: "Title", default: "Lane" },
      { type: "select", key: "orientation", label: "Orientation", default: "horizontal",
        options: [{ value: "horizontal", label: "Row" }, { value: "vertical", label: "Column" }] },
    ],
    defaultConfig: { title: "Lane", orientation: "horizontal" },
    resizable: { minWidth: 160, minHeight: 72 },
  },
  {
    // Terminal lane — a lane that OWNS a terminal for the length of the run.
    //
    // Visually a swimlane, and `layout` for the same reason the plain lane is:
    // a lane is not a step, so it never executes and never appears in topo
    // order. What is new is that it DECLARES a resource. The runtime opens its
    // terminal lazily, when the first terminal node inside it runs, and closes
    // it in the run's `finally` — so a graph that never reaches a terminal node
    // never spawns a process, and one that does gets exactly one session no
    // matter how many nodes use it.
    //
    // Membership is `parentId`, which already persists into the WorkflowSchema.
    // That is what lets a headless runtime resolve the same grouping the canvas
    // shows, without a second association to keep in sync.
    name: "@particle-academy/terminal_lane",
    aliases: ["terminal_lane", "@fancy/terminal_lane"],
    category: "layout",
    label: "Terminal lane",
    description: "A lane that owns one terminal. Opens at the first terminal node, closes when the run ends.",
    icon: "▣",
    inputs: [],
    outputs: [],
    configSchema: [
      { type: "text", key: "title", label: "Title", default: "Terminal" },
      {
        type: "text",
        key: "command",
        label: "Command",
        placeholder: "Leave empty for the default shell",
      },
      { type: "text", key: "cwd", label: "Working directory", placeholder: "Host default" },
      { type: "keyvalue", key: "env", label: "Environment" },
      {
        type: "select",
        key: "orientation",
        label: "Orientation",
        default: "horizontal",
        options: [
          { value: "horizontal", label: "Row" },
          { value: "vertical", label: "Column" },
        ],
      },
    ],
    defaultConfig: { title: "Terminal", orientation: "horizontal" },
    resizable: { minWidth: 220, minHeight: 120 },
  },
  {
    // Terminal nodes. All three live inside a terminal lane and talk to the
    // session that lane owns; outside one they abort by name rather than
    // opening a shell of their own.
    name: "@particle-academy/terminal_run",
    aliases: ["terminal_run", "@fancy/terminal_run"],
    category: "io",
    label: "Run in terminal",
    description: "Run a shell command in the lane's terminal and wait for its exit code.",
    icon: "$",
    inputs: [{ id: "in" }],
    outputs: [{ id: "out", label: "output" }],
    executor: terminalRunExecutor,
    configSchema: [
      {
        type: "textarea",
        key: "command",
        label: "Command",
        rows: 3,
        required: true,
        placeholder: "npm test",
        description:
          "Runs in the lane's shell, so `cd` and exported variables persist between nodes. "
          + "SHELL ONLY — a TUI never returns to a prompt, so use Send + Await for one.",
      },
      {
        type: "number",
        key: "timeoutMs",
        label: "Timeout (ms)",
        default: 120000,
        description: "How long to wait for the command to finish before failing the run.",
      },
      {
        type: "switch",
        key: "failOnNonZero",
        label: "Fail the run on a non-zero exit",
        default: true,
        description:
          "On by default. Turning it off means a failed command lets the run report success — "
          + "read the exit code on the output port and branch on it instead.",
      },
    ],
    defaultConfig: { command: "", timeoutMs: 120000, failOnNonZero: true },
  },

  {
    name: "@particle-academy/terminal_send",
    aliases: ["terminal_send", "@fancy/terminal_send"],
    category: "io",
    label: "Send to terminal",
    description: "Type text at whatever is running in the lane's terminal, without waiting.",
    icon: "⌨",
    inputs: [{ id: "in" }],
    outputs: [{ id: "out", label: "sent" }],
    executor: terminalSendExecutor,
    configSchema: [
      {
        type: "textarea",
        key: "text",
        label: "Text",
        rows: 4,
        placeholder: "Summarise the failing test and propose a fix.",
        description: "What to type. This is how a graph prompts an agent TUI such as Claude Code or Codex.",
      },
      {
        type: "switch",
        key: "submit",
        label: "Press Enter",
        default: true,
        description: "Off leaves the text on the input line — useful for building one up across several nodes.",
      },
      {
        type: "switch",
        key: "clearFirst",
        label: "Forget earlier output first",
        default: false,
        description:
          "Discards anything the terminal said before this send, so a following Await cannot match "
          + "a prompt left over from the previous exchange.",
      },
    ],
    defaultConfig: { text: "", submit: true, clearFirst: false },
  },

  {
    name: "@particle-academy/terminal_await",
    aliases: ["terminal_await", "@fancy/terminal_await"],
    category: "io",
    label: "Await terminal output",
    description: "Wait until the lane's terminal prints something that matches.",
    icon: "⏱",
    inputs: [{ id: "in" }],
    outputs: [{ id: "out", label: "output" }],
    executor: terminalAwaitExecutor,
    configSchema: [
      {
        type: "text",
        key: "pattern",
        label: "Wait for",
        required: true,
        placeholder: "esc to interrupt",
        description: "Matched against the output with colour codes already stripped, so match what you SEE.",
      },
      {
        type: "select",
        key: "mode",
        label: "Match as",
        default: "text",
        options: [
          { value: "text", label: "Plain text" },
          { value: "regex", label: "Regular expression" },
        ],
        description: "Regex mode also returns capture groups, which is how a value gets out of a prompt.",
      },
      {
        type: "number",
        key: "timeoutMs",
        label: "Timeout (ms)",
        default: 120000,
      },
      {
        type: "select",
        key: "onTimeout",
        label: "If it never appears",
        default: "fail",
        options: [
          { value: "fail", label: "Fail the run" },
          { value: "continue", label: "Continue with matched: false" },
        ],
        description:
          "Failing is the default. Continuing lets the next node type at a process that never became "
          + "ready while the run still reports success, so it has to be asked for.",
      },
    ],
    defaultConfig: { pattern: "", mode: "text", timeoutMs: 120000, onTimeout: "fail" },
  },

  {
    // Note — a sticky-note annotation. Portless + visual-only: the runtime skips
    // the `annotation` category, so a note's text NEVER reaches a runner — it
    // rides in the document purely for people, editors, and MCP tools. Uses its
    // own renderer (NoteNode); double-click on the canvas to edit in place.
    name: "@particle-academy/note",
    aliases: ["note", "@fancy/note"],
    category: "annotation",
    label: "Note",
    description: "A sticky note that documents the canvas. Never runs — editor + agent only.",
    icon: "🗒",
    inputs: [],
    outputs: [],
    configSchema: [
      { type: "text", key: "title", label: "Title", placeholder: "Optional heading" },
      { type: "textarea", key: "text", label: "Note", rows: 5, placeholder: "What does this part of the flow do?" },
      { type: "select", key: "color", label: "Color", default: "amber", options: [
        { value: "amber", label: "Amber" },
        { value: "sky", label: "Sky" },
        { value: "violet", label: "Violet" },
        { value: "emerald", label: "Emerald" },
        { value: "rose", label: "Rose" },
        { value: "slate", label: "Slate" },
      ] },
    ],
    defaultConfig: { text: "", color: "amber" },
    resizable: { minWidth: 140, minHeight: 80 },
  },
];

/**
 * Register every built-in kind AS DATA -- no renderers.
 *
 * This is what `registry.ts` self-populates with, so a headless consumer gets
 * the full vocabulary without React. `builtin.ts` re-registers the four kinds
 * that have renderers on top; `registerBuiltinKindInternal` replaces a BUILTIN
 * by name, so that upgrades them in place.
 *
 * Both go through that internal registrar rather than the public
 * `registerNodeKind`, so neither can overwrite a kind a HOST has claimed. See
 * 0.66.2: that used to happen on every call, silently.
 */
export function registerBuiltinKindData(): void {
  for (const k of KINDS) registerBuiltinKindInternal(k);
}

/** The raw table, renderer-free. `builtin.ts` exports the decorated one. */
export const BUILTIN_KIND_DATA: NodeKindDefinition[] = KINDS;
