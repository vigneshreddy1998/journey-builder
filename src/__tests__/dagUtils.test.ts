import { describe, it, expect } from 'vitest';
import { getDirectParents, getDirectParentIds, getTransitiveAncestors, topologicalSort } from '../utils/dagUtils';
import type { BlueprintGraph } from '../types';

/**
 * Test DAG (mirrors the challenge diagram):
 *   Form A → Form B → Form D
 *   Form A → Form C → Form E
 */
const graph: BlueprintGraph = {
  forms: [
    { id: 'form-a', name: 'Form A', fields: [] },
    { id: 'form-b', name: 'Form B', fields: [] },
    { id: 'form-c', name: 'Form C', fields: [] },
    { id: 'form-d', name: 'Form D', fields: [] },
    { id: 'form-e', name: 'Form E', fields: [] },
  ],
  edges: [
    { from: 'form-a', to: 'form-b' },
    { from: 'form-a', to: 'form-c' },
    { from: 'form-b', to: 'form-d' },
    { from: 'form-c', to: 'form-e' },
  ],
};

// ─── getDirectParentIds ────────────────────────────────────────────────────────

describe('getDirectParentIds', () => {
  it('returns a Set of direct parent ids', () => {
    expect(getDirectParentIds('form-d', graph)).toEqual(new Set(['form-b']));
  });

  it('returns empty Set for the root node', () => {
    expect(getDirectParentIds('form-a', graph)).toEqual(new Set());
  });
});

// ─── getDirectParents ──────────────────────────────────────────────────────────

describe('getDirectParents', () => {
  it('returns Form B as the direct parent of Form D', () => {
    const parents = getDirectParents('form-d', graph);
    expect(parents.map((f) => f.id)).toEqual(['form-b']);
  });

  it('returns Form A as the direct parent of Form B', () => {
    const parents = getDirectParents('form-b', graph);
    expect(parents.map((f) => f.id)).toEqual(['form-a']);
  });

  it('returns Form A as the direct parent of Form C', () => {
    const parents = getDirectParents('form-c', graph);
    expect(parents.map((f) => f.id)).toEqual(['form-a']);
  });

  it('returns empty array for a root node', () => {
    expect(getDirectParents('form-a', graph)).toHaveLength(0);
  });

  it('returns empty array for an unknown form id', () => {
    expect(getDirectParents('form-z', graph)).toHaveLength(0);
  });
});

// ─── getTransitiveAncestors ────────────────────────────────────────────────────

describe('getTransitiveAncestors', () => {
  it('returns Form A as transitive ancestor of Form D (skipping direct parent Form B)', () => {
    const ancestors = getTransitiveAncestors('form-d', graph);
    const ids = ancestors.map((f) => f.id);
    expect(ids).toContain('form-a');
    expect(ids).not.toContain('form-b'); // direct parent — excluded
    expect(ids).not.toContain('form-d'); // self — excluded
  });

  it('returns Form A as transitive ancestor of Form E (skipping direct parent Form C)', () => {
    const ancestors = getTransitiveAncestors('form-e', graph);
    const ids = ancestors.map((f) => f.id);
    expect(ids).toContain('form-a');
    expect(ids).not.toContain('form-c'); // direct parent — excluded
  });

  it('returns empty array for root node Form A', () => {
    expect(getTransitiveAncestors('form-a', graph)).toHaveLength(0);
  });

  it('returns empty array for Form B (direct parent is root, no transitive ancestors)', () => {
    expect(getTransitiveAncestors('form-b', graph)).toHaveLength(0);
  });

  it('handles an unknown form id gracefully', () => {
    expect(getTransitiveAncestors('form-z', graph)).toHaveLength(0);
  });
});

// ─── topologicalSort ──────────────────────────────────────────────────────────

describe('topologicalSort', () => {
  it('places Form A before its children', () => {
    const ids = topologicalSort(graph).map((f) => f.id);
    expect(ids.indexOf('form-a')).toBeLessThan(ids.indexOf('form-b'));
    expect(ids.indexOf('form-a')).toBeLessThan(ids.indexOf('form-c'));
  });

  it('places Form B before Form D', () => {
    const ids = topologicalSort(graph).map((f) => f.id);
    expect(ids.indexOf('form-b')).toBeLessThan(ids.indexOf('form-d'));
  });

  it('places Form C before Form E', () => {
    const ids = topologicalSort(graph).map((f) => f.id);
    expect(ids.indexOf('form-c')).toBeLessThan(ids.indexOf('form-e'));
  });

  it('includes every form in the output', () => {
    expect(topologicalSort(graph)).toHaveLength(graph.forms.length);
  });

  it('handles an empty graph', () => {
    expect(topologicalSort({ forms: [], edges: [] })).toHaveLength(0);
  });

  it('handles a single-node graph', () => {
    const single: BlueprintGraph = {
      forms: [{ id: 'a', name: 'A', fields: [] }],
      edges: [],
    };
    expect(topologicalSort(single).map((f) => f.id)).toEqual(['a']);
  });
});
