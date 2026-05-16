import type { BlueprintGraph } from '../types';
import { MOCK_BLUEPRINT_GRAPH } from '../mocks/mockGraph';

const API_BASE = import.meta.env.VITE_API_BASE as string | undefined;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Fetches the blueprint graph.
 * Falls back to mock data when VITE_API_BASE is not configured.
 */
export async function fetchBlueprintGraph(): Promise<BlueprintGraph> {
  if (!API_BASE) {
    await new Promise((r) => setTimeout(r, 250));
    return MOCK_BLUEPRINT_GRAPH;
  }

  const res = await fetch(`${API_BASE}/action-blueprint-graph-get`);

  if (!res.ok) {
    throw new ApiError(res.status, `Failed to fetch blueprint: ${res.statusText}`);
  }

  return res.json() as Promise<BlueprintGraph>;
}
