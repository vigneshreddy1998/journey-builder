import { describe, it, expect } from 'vitest';
import { prefillReducer } from '../context/prefillReducer';
import type { PrefillMapping, DataElementRef } from '../types';

const ref: DataElementRef = {
  sourceId: 'form-a',
  sourceLabel: 'Form A',
  fieldId: 'fa-email',
  fieldName: 'email',
};

describe('prefillReducer', () => {
  it('SET_MAPPING adds a mapping for a field', () => {
    const state: PrefillMapping = {};
    const next = prefillReducer(state, {
      type: 'SET_MAPPING',
      formId: 'form-d',
      fieldId: 'fd-email',
      ref,
    });
    expect(next['form-d']['fd-email']).toEqual(ref);
  });

  it('SET_MAPPING preserves other existing mappings', () => {
    const state: PrefillMapping = {
      'form-d': { 'fd-name': ref },
    };
    const next = prefillReducer(state, {
      type: 'SET_MAPPING',
      formId: 'form-d',
      fieldId: 'fd-email',
      ref,
    });
    expect(next['form-d']['fd-name']).toEqual(ref);
    expect(next['form-d']['fd-email']).toEqual(ref);
  });

  it('SET_MAPPING does not mutate the original state', () => {
    const state: PrefillMapping = {};
    prefillReducer(state, { type: 'SET_MAPPING', formId: 'form-d', fieldId: 'fd-email', ref });
    expect(state).toEqual({});
  });

  it('CLEAR_MAPPING sets the field value to null', () => {
    const state: PrefillMapping = {
      'form-d': { 'fd-email': ref },
    };
    const next = prefillReducer(state, {
      type: 'CLEAR_MAPPING',
      formId: 'form-d',
      fieldId: 'fd-email',
    });
    expect(next['form-d']['fd-email']).toBeNull();
  });

  it('CLEAR_MAPPING preserves other fields', () => {
    const state: PrefillMapping = {
      'form-d': { 'fd-email': ref, 'fd-name': ref },
    };
    const next = prefillReducer(state, {
      type: 'CLEAR_MAPPING',
      formId: 'form-d',
      fieldId: 'fd-email',
    });
    expect(next['form-d']['fd-name']).toEqual(ref);
  });

  it('RESET returns an empty mapping', () => {
    const state: PrefillMapping = {
      'form-d': { 'fd-email': ref },
      'form-e': { 'fe-name': ref },
    };
    const next = prefillReducer(state, { type: 'RESET' });
    expect(next).toEqual({});
  });

  it('unknown action returns the current state unchanged', () => {
    const state: PrefillMapping = { 'form-d': { 'fd-email': ref } };
    // @ts-expect-error intentionally invalid action
    const next = prefillReducer(state, { type: 'UNKNOWN' });
    expect(next).toBe(state);
  });
});
