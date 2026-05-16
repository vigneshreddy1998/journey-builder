import { useMemo, useEffect, useRef } from 'react';
import type { DataSourceContext, DataSourceGroup } from '../types';
import { resolveDataSourceGroups } from '../dataSources/registry';

/**
 * Resolves all available prefill data source groups for a target form.
 * Memoised — only recomputes when targetFormId or graph identity changes.
 */
export function useDataSourceGroups(context: DataSourceContext): DataSourceGroup[] {
  return useMemo(
    () => resolveDataSourceGroups(context),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [context.targetFormId, context.graph],
  );
}

/**
 * Traps keyboard focus within a container while mounted.
 * Improves accessibility for modal dialogs.
 */
export function useFocusTrap<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const focusable = container.querySelectorAll<HTMLElement>(
      'button, input, [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last?.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    }

    container.addEventListener('keydown', handleKeyDown);
    first?.focus();
    return () => container.removeEventListener('keydown', handleKeyDown);
  }, []);

  return ref;
}

/**
 * Fires a handler when Escape is pressed globally.
 */
export function useEscapeKey(handler: () => void) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') handler(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [handler]);
}
