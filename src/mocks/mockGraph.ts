import type { BlueprintGraph } from '../types';

/**
 * Mock data matching the challenge DAG:
 *   Form A → Form B → Form D
 *   Form A → Form C → Form E
 */
export const MOCK_BLUEPRINT_GRAPH: BlueprintGraph = {
  forms: [
    {
      id: 'form-a',
      name: 'Form A',
      fields: [
        { id: 'fa-email', name: 'email', type: 'email' },
        { id: 'fa-name', name: 'name', type: 'text' },
        { id: 'fa-id', name: 'id', type: 'text' },
      ],
    },
    {
      id: 'form-b',
      name: 'Form B',
      fields: [
        { id: 'fb-completed_at', name: 'completed_at', type: 'date' },
        { id: 'fb-button', name: 'button', type: 'button' },
        { id: 'fb-dynamic_checkbox_group', name: 'dynamic_checkbox_group', type: 'checkbox' },
        { id: 'fb-dynamic_object', name: 'dynamic_object', type: 'object' },
        { id: 'fb-email', name: 'email', type: 'email' },
        { id: 'fb-id', name: 'id', type: 'text' },
        { id: 'fb-multi_select', name: 'multi_select', type: 'select' },
        { id: 'fb-name', name: 'name', type: 'text' },
        { id: 'fb-notes', name: 'notes', type: 'textarea' },
      ],
    },
    {
      id: 'form-c',
      name: 'Form C',
      fields: [
        { id: 'fc-email', name: 'email', type: 'email' },
        { id: 'fc-id', name: 'id', type: 'text' },
        { id: 'fc-name', name: 'name', type: 'text' },
        { id: 'fc-status', name: 'status', type: 'text' },
      ],
    },
    {
      id: 'form-d',
      name: 'Form D',
      fields: [
        { id: 'fd-dynamic_checkbox_group', name: 'dynamic_checkbox_group', type: 'checkbox' },
        { id: 'fd-dynamic_object', name: 'dynamic_object', type: 'object' },
        { id: 'fd-email', name: 'email', type: 'email' },
        { id: 'fd-id', name: 'id', type: 'text' },
        { id: 'fd-name', name: 'name', type: 'text' },
      ],
    },
    {
      id: 'form-e',
      name: 'Form E',
      fields: [
        { id: 'fe-email', name: 'email', type: 'email' },
        { id: 'fe-id', name: 'id', type: 'text' },
        { id: 'fe-name', name: 'name', type: 'text' },
        { id: 'fe-score', name: 'score', type: 'number' },
      ],
    },
  ],
  edges: [
    { from: 'form-a', to: 'form-b' },
    { from: 'form-a', to: 'form-c' },
    { from: 'form-b', to: 'form-d' },
    { from: 'form-c', to: 'form-e' },
  ],
};
