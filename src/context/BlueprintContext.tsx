import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import type {
  BlueprintGraph,
  PrefillMapping,
  DataElementRef,
  AsyncState,
} from '../types';
import { fetchBlueprintGraph } from '../api/blueprintApi';
import { topologicalSort } from '../utils/dagUtils';
import { prefillReducer } from './prefillReducer';

// ─── Context Shape ────────────────────────────────────────────────────────────

interface BlueprintContextValue {
  graphState: AsyncState<BlueprintGraph>;
  sortedForms: ReturnType<typeof topologicalSort>;
  prefillMapping: PrefillMapping;
  setMapping: (formId: string, fieldId: string, ref: DataElementRef) => void;
  clearMapping: (formId: string, fieldId: string) => void;
  resetMapping: () => void;
}

const BlueprintContext = createContext<BlueprintContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

interface BlueprintProviderProps {
  children: ReactNode;
}

export function BlueprintProvider({ children }: BlueprintProviderProps) {
  const [graphState, setGraphState] = useState<AsyncState<BlueprintGraph>>({
    data: null,
    loading: true,
    error: null,
  });

  const [prefillMapping, dispatch] = useReducer(prefillReducer, {});

  useEffect(() => {
    let cancelled = false;

    fetchBlueprintGraph()
      .then((data) => {
        if (!cancelled) setGraphState({ data, loading: false, error: null });
      })
      .catch((err: Error) => {
        if (!cancelled) setGraphState({ data: null, loading: false, error: err.message });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const sortedForms = useMemo(
    () => (graphState.data ? topologicalSort(graphState.data) : []),
    [graphState.data],
  );

  const setMapping = useCallback((formId: string, fieldId: string, ref: DataElementRef) => {
    dispatch({ type: 'SET_MAPPING', formId, fieldId, ref });
  }, []);

  const clearMapping = useCallback((formId: string, fieldId: string) => {
    dispatch({ type: 'CLEAR_MAPPING', formId, fieldId });
  }, []);

  const resetMapping = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const value = useMemo(
    () => ({ graphState, sortedForms, prefillMapping, setMapping, clearMapping, resetMapping }),
    [graphState, sortedForms, prefillMapping, setMapping, clearMapping, resetMapping],
  );

  return <BlueprintContext.Provider value={value}>{children}</BlueprintContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useBlueprintContext(): BlueprintContextValue {
  const ctx = useContext(BlueprintContext);
  if (!ctx) {
    throw new Error('useBlueprintContext must be used within <BlueprintProvider>');
  }
  return ctx;
}
