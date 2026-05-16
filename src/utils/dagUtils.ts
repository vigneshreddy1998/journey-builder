import type { BlueprintGraph, Form } from '../types';

/**
 * Returns the set of form IDs that directly feed into the target form.
 */
export function getDirectParentIds(formId: string, graph: BlueprintGraph): Set<string> {
  return new Set(graph.edges.filter((e) => e.to === formId).map((e) => e.from));
}

/**
 * Returns the direct parent Form objects for a given form.
 */
export function getDirectParents(formId: string, graph: BlueprintGraph): Form[] {
  const parentIds = getDirectParentIds(formId, graph);
  return graph.forms.filter((f) => parentIds.has(f.id));
}

/**
 * Returns all ancestors reachable above a given form via BFS,
 * excluding the form itself and its direct parents.
 *
 * Example: in A→B→D, getTransitiveAncestors('form-d') returns [A].
 */
export function getTransitiveAncestors(formId: string, graph: BlueprintGraph): Form[] {
  const directParentIds = getDirectParentIds(formId, graph);
  const visited = new Set<string>([formId, ...directParentIds]);
  const queue = [...directParentIds];
  const ancestors: Form[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const edge of graph.edges) {
      if (edge.to === current && !visited.has(edge.from)) {
        visited.add(edge.from);
        queue.push(edge.from);
        const form = graph.forms.find((f) => f.id === edge.from);
        if (form) ancestors.push(form);
      }
    }
  }

  return ancestors;
}

/**
 * Topologically sorts forms using Kahn's algorithm.
 * Returns forms in dependency order — roots first.
 * Cyclic nodes are excluded from the output.
 */
export function topologicalSort(graph: BlueprintGraph): Form[] {
  const inDegree = new Map<string, number>(graph.forms.map((f) => [f.id, 0]));
  for (const edge of graph.edges) {
    inDegree.set(edge.to, (inDegree.get(edge.to) ?? 0) + 1);
  }

  const formById = new Map(graph.forms.map((f) => [f.id, f]));
  const queue: Form[] = graph.forms.filter((f) => inDegree.get(f.id) === 0);
  const sorted: Form[] = [];

  while (queue.length > 0) {
    const node = queue.shift()!;
    sorted.push(node);
    for (const edge of graph.edges) {
      if (edge.from === node.id) {
        const deg = (inDegree.get(edge.to) ?? 1) - 1;
        inDegree.set(edge.to, deg);
        if (deg === 0) {
          const form = formById.get(edge.to);
          if (form) queue.push(form);
        }
      }
    }
  }

  return sorted;
}
