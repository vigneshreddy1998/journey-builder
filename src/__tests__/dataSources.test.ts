import { describe, it, expect } from 'vitest';
import { DATA_SOURCE_REGISTRY, resolveDataSourceGroups } from '../dataSources/registry';
import type { BlueprintGraph, DataSourceContext } from '../types';

/**
 * Test DAG:  Form A → Form B → Form D
 */
const graph: BlueprintGraph = {
  forms: [
    {
      id: 'form-a',
      name: 'Form A',
      fields: [
        { id: 'fa-email', name: 'email', type: 'email' },
        { id: 'fa-name',  name: 'name',  type: 'text'  },
      ],
    },
    {
      id: 'form-b',
      name: 'Form B',
      fields: [
        { id: 'fb-email', name: 'email', type: 'email' },
        { id: 'fb-name',  name: 'name',  type: 'text'  },
      ],
    },
    {
      id: 'form-d',
      name: 'Form D',
      fields: [{ id: 'fd-email', name: 'email', type: 'email' }],
    },
  ],
  edges: [
    { from: 'form-a', to: 'form-b' },
    { from: 'form-b', to: 'form-d' },
  ],
};

const contextForD: DataSourceContext = {
  targetFormId: 'form-d',
  graph,
  prefillMapping: {},
};

// ─── Registry structure ────────────────────────────────────────────────────────

describe('DATA_SOURCE_REGISTRY', () => {
  it('contains the four required sources', () => {
    const ids = DATA_SOURCE_REGISTRY.map((s) => s.id);
    expect(ids).toContain('direct-parent-forms');
    expect(ids).toContain('transitive-ancestor-forms');
    expect(ids).toContain('action-properties');
    expect(ids).toContain('client-org-properties');
  });

  it('has unique ids across all sources', () => {
    const ids = DATA_SOURCE_REGISTRY.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every source has a non-empty label', () => {
    DATA_SOURCE_REGISTRY.forEach((s) => {
      expect(s.label.trim().length).toBeGreaterThan(0);
    });
  });
});

// ─── direct-parent-forms ───────────────────────────────────────────────────────

describe('directParentFormsSource', () => {
  const source = DATA_SOURCE_REGISTRY.find((s) => s.id === 'direct-parent-forms')!;

  it('returns Form B (direct parent) for Form D', () => {
    const groups = source.getGroups(contextForD);
    expect(groups.some((g) => g.id === 'form-b')).toBe(true);
  });

  it('does NOT return Form A (transitive) for Form D', () => {
    const groups = source.getGroups(contextForD);
    expect(groups.some((g) => g.id === 'form-a')).toBe(false);
  });

  it('returns the correct fields for the parent form', () => {
    const groups = source.getGroups(contextForD);
    const formBGroup = groups.find((g) => g.id === 'form-b')!;
    const fieldNames = formBGroup.fields.map((f) => f.name);
    expect(fieldNames).toContain('email');
    expect(fieldNames).toContain('name');
  });

  it('returns empty for a root node (no parents)', () => {
    const ctx: DataSourceContext = { ...contextForD, targetFormId: 'form-a' };
    expect(source.getGroups(ctx)).toHaveLength(0);
  });
});

// ─── transitive-ancestor-forms ────────────────────────────────────────────────

describe('transitiveAncestorFormsSource', () => {
  const source = DATA_SOURCE_REGISTRY.find((s) => s.id === 'transitive-ancestor-forms')!;

  it('returns Form A (transitive ancestor) for Form D', () => {
    const groups = source.getGroups(contextForD);
    expect(groups.some((g) => g.id === 'form-a')).toBe(true);
  });

  it('does NOT return Form B (direct parent) for Form D', () => {
    const groups = source.getGroups(contextForD);
    expect(groups.some((g) => g.id === 'form-b')).toBe(false);
  });

  it('returns empty for Form B (direct parent is root, no transitive ancestors)', () => {
    const ctx: DataSourceContext = { ...contextForD, targetFormId: 'form-b' };
    expect(source.getGroups(ctx)).toHaveLength(0);
  });
});

// ─── action-properties ────────────────────────────────────────────────────────

describe('actionPropertiesSource', () => {
  const source = DATA_SOURCE_REGISTRY.find((s) => s.id === 'action-properties')!;

  it('always returns at least one group with fields', () => {
    const groups = source.getGroups(contextForD);
    expect(groups.length).toBeGreaterThan(0);
    expect(groups[0].fields.length).toBeGreaterThan(0);
  });

  it('is context-independent (same result regardless of targetFormId)', () => {
    const ctxA: DataSourceContext = { ...contextForD, targetFormId: 'form-a' };
    expect(source.getGroups(contextForD)).toEqual(source.getGroups(ctxA));
  });
});

// ─── client-org-properties ────────────────────────────────────────────────────

describe('clientOrgPropertiesSource', () => {
  const source = DATA_SOURCE_REGISTRY.find((s) => s.id === 'client-org-properties')!;

  it('always returns at least one group with fields', () => {
    const groups = source.getGroups(contextForD);
    expect(groups.length).toBeGreaterThan(0);
    expect(groups[0].fields.length).toBeGreaterThan(0);
  });
});

// ─── resolveDataSourceGroups ──────────────────────────────────────────────────

describe('resolveDataSourceGroups', () => {
  it('aggregates groups from all sources in registry order', () => {
    const groups = resolveDataSourceGroups(contextForD);
    const ids = groups.map((g) => g.id);
    expect(ids).toContain('form-b');              // direct parent
    expect(ids).toContain('form-a');              // transitive ancestor
    expect(ids).toContain('action-properties');
    expect(ids).toContain('client-org-properties');
  });

  it('filters out empty groups', () => {
    // Form A has no parents — direct-parent and transitive-ancestor sources return nothing
    const ctxA: DataSourceContext = { ...contextForD, targetFormId: 'form-a' };
    const groups = resolveDataSourceGroups(ctxA);
    groups.forEach((g) => {
      expect(g.fields.length).toBeGreaterThan(0);
    });
  });
});
