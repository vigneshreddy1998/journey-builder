import { useState, useCallback } from 'react';
import { BlueprintProvider, useBlueprintContext } from './context/BlueprintContext';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { FormList } from './components/FormList/FormList';
import { PrefillPanel } from './components/PrefillPanel/PrefillPanel';
import { DataSourceModal } from './components/DataSourceModal/DataSourceModal';
import { resolveDataSourceGroups } from './dataSources/registry';
import styles from './App.module.css';

// ─── Inner app — consumes context ─────────────────────────────────────────────

function JourneyBuilderApp() {
  const { graphState, sortedForms, prefillMapping, setMapping, clearMapping } =
    useBlueprintContext();

  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);

  const selectedForm = sortedForms.find((f) => f.id === selectedFormId) ?? null;

  const dataSourceGroups = resolveDataSourceGroups({
    targetFormId: selectedFormId ?? '',
    graph: graphState.data ?? { forms: [], edges: [] },
    prefillMapping,
  });

  const handleFieldClick = useCallback((fieldId: string) => {
    setActiveFieldId(fieldId);
  }, []);

  const handleClearField = useCallback(
    (fieldId: string) => {
      if (selectedFormId) clearMapping(selectedFormId, fieldId);
    },
    [selectedFormId, clearMapping],
  );

  const handleModalSelect = useCallback(
    (ref: Parameters<typeof setMapping>[2]) => {
      if (selectedFormId && activeFieldId) {
        setMapping(selectedFormId, activeFieldId, ref);
        setActiveFieldId(null);
      }
    },
    [selectedFormId, activeFieldId, setMapping],
  );

  const handleModalCancel = useCallback(() => setActiveFieldId(null), []);

  if (graphState.loading) {
    return (
      <div className={styles.state}>
        <div className={styles.spinner} aria-label="Loading blueprint" />
        <p className={styles.stateText}>Loading blueprint…</p>
      </div>
    );
  }

  if (graphState.error) {
    return (
      <div className={styles.state}>
        <p className={styles.stateError}>
          <strong>Failed to load blueprint</strong>
          <span>{graphState.error}</span>
        </p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.workspace}>
        <FormList
          forms={sortedForms}
          selectedFormId={selectedFormId}
          onSelectForm={setSelectedFormId}
        />
        <main className={styles.main}>
          {selectedForm ? (
            <PrefillPanel
              form={selectedForm}
              mapping={prefillMapping}
              onFieldClick={handleFieldClick}
              onClearField={handleClearField}
            />
          ) : (
            <div className={styles.empty} role="status">
              <span className={styles.emptyIcon} aria-hidden="true">⊞</span>
              <p className={styles.emptyText}>Select a form to configure prefill mappings</p>
            </div>
          )}
        </main>
      </div>

      {activeFieldId && (
        <DataSourceModal
          groups={dataSourceGroups}
          onSelect={handleModalSelect}
          onCancel={handleModalCancel}
        />
      )}
    </>
  );
}

// ─── Root — wires providers and error boundary ────────────────────────────────

export default function App() {
  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <div className={styles.logo}>
          <span className={styles.logoMark} aria-hidden="true">⬡</span>
          Journey Builder
        </div>
        <span className={styles.badge}>Prefill Configuration</span>
      </header>

      <ErrorBoundary>
        <BlueprintProvider>
          <JourneyBuilderApp />
        </BlueprintProvider>
      </ErrorBoundary>
    </div>
  );
}
