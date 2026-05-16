// ─── Domain: Blueprint Graph ──────────────────────────────────────────────────

export interface FormField {
  id: string;
  name: string;
  type: string;
}

export interface Form {
  id: string;
  name: string;
  fields: FormField[];
}

export interface GraphEdge {
  /** Source form id (upstream) */
  from: string;
  /** Target form id (downstream — depends on `from`) */
  to: string;
}

export interface BlueprintGraph {
  forms: Form[];
  edges: GraphEdge[];
}

// ─── Domain: Prefill Mapping ──────────────────────────────────────────────────

/** A resolved reference to a specific upstream data element */
export interface DataElementRef {
  sourceId: string;    // e.g. "form-b" | "action-properties"
  sourceLabel: string; // e.g. "Form B" | "Action Properties"
  fieldId: string;
  fieldName: string;
}

/**
 * Nested map: formId -> fieldId -> DataElementRef | null
 * null = explicitly cleared; undefined key = never configured
 */
export type PrefillMapping = Record<string, Record<string, DataElementRef | null>>;

// ─── Domain: Prefill State Actions ───────────────────────────────────────────

export type PrefillAction =
  | { type: 'SET_MAPPING'; formId: string; fieldId: string; ref: DataElementRef }
  | { type: 'CLEAR_MAPPING'; formId: string; fieldId: string }
  | { type: 'RESET' };

// ─── Domain: Data Sources (pluggable registry) ────────────────────────────────

export interface DataSourceContext {
  targetFormId: string;
  graph: BlueprintGraph;
  prefillMapping: PrefillMapping;
}

export interface DataSourceField {
  id: string;
  name: string;
  sourceId: string;
  sourceLabel: string;
}

export interface DataSourceGroup {
  id: string;
  label: string;
  fields: DataSourceField[];
}

/**
 * Contract for a pluggable data source.
 * Implement this and register in src/dataSources/registry.ts
 * to add new upstream data without touching existing code.
 */
export interface DataSource {
  id: string;
  label: string;
  getGroups: (context: DataSourceContext) => DataSourceGroup[];
}

// ─── Async State ──────────────────────────────────────────────────────────────

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}
