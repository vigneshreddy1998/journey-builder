import type { PrefillMapping, PrefillAction } from '../types';

export function prefillReducer(state: PrefillMapping, action: PrefillAction): PrefillMapping {
  switch (action.type) {
    case 'SET_MAPPING':
      return {
        ...state,
        [action.formId]: {
          ...state[action.formId],
          [action.fieldId]: action.ref,
        },
      };

    case 'CLEAR_MAPPING':
      return {
        ...state,
        [action.formId]: {
          ...state[action.formId],
          [action.fieldId]: null,
        },
      };

    case 'RESET':
      return {};

    default:
      return state;
  }
}
