import { memo, useCallback } from 'react';
import type { Form, PrefillMapping, DataElementRef } from '../../types';
import styles from './PrefillPanel.module.css';

interface FieldRowProps {
  fieldId: string;
  fieldName: string;
  mapped: DataElementRef | null;
  onFieldClick: (fieldId: string) => void;
  onClearField: (fieldId: string) => void;
}

const FieldRow = memo(function FieldRow({
  fieldId,
  fieldName,
  mapped,
  onFieldClick,
  onClearField,
}: FieldRowProps) {
  return (
    <li className={styles.fieldRow}>
      <button
        className={`${styles.fieldBtn} ${mapped ? styles.mapped : styles.unmapped}`}
        onClick={() => { if (!mapped) onFieldClick(fieldId); }}
        aria-label={
          mapped
            ? `${fieldName} is prefilled from ${mapped.sourceLabel} › ${mapped.fieldName}`
            : `Click to configure prefill for ${fieldName}`
        }
        aria-haspopup={!mapped ? 'dialog' : undefined}
      >
        <span className={styles.fieldIcon} aria-hidden="true">⊟</span>
        <span className={styles.fieldName}>{fieldName}</span>
        {mapped && (
          <span className={styles.mappedBadge}>
            {mapped.sourceLabel} › {mapped.fieldName}
          </span>
        )}
      </button>

      {mapped && (
        <button
          className={styles.clearBtn}
          onClick={() => onClearField(fieldId)}
          aria-label={`Clear prefill mapping for ${fieldName}`}
          title="Clear mapping"
        >
          ✕
        </button>
      )}
    </li>
  );
});

// ─────────────────────────────────────────────────────────────────────────────

interface PrefillPanelProps {
  form: Form;
  mapping: PrefillMapping;
  onFieldClick: (fieldId: string) => void;
  onClearField: (fieldId: string) => void;
}

export const PrefillPanel = memo(function PrefillPanel({
  form,
  mapping,
  onFieldClick,
  onClearField,
}: PrefillPanelProps) {
  const formMapping = mapping[form.id] ?? {};

  const handleFieldClick = useCallback((fieldId: string) => onFieldClick(fieldId), [onFieldClick]);
  const handleClearField = useCallback((fieldId: string) => onClearField(fieldId), [onClearField]);

  const mappedCount = Object.values(formMapping).filter(Boolean).length;

  return (
    <section className={styles.panel} aria-label={`Prefill configuration for ${form.name}`}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span className={styles.formIcon} aria-hidden="true">⊞</span>
          <h2 className={styles.formName}>{form.name}</h2>
          {mappedCount > 0 && (
            <span className={styles.mappedCount} title={`${mappedCount} field(s) configured`}>
              {mappedCount} mapped
            </span>
          )}
        </div>

        <div className={styles.prefillCard}>
          <div>
            <p className={styles.cardTitle}>Prefill</p>
            <p className={styles.cardSub}>Prefill fields for this form</p>
          </div>
          <div className={styles.toggleOn} role="img" aria-label="Prefill enabled" />
        </div>
      </div>

      <ul className={styles.fieldList} aria-label="Form fields">
        {form.fields.map((field) => (
          <FieldRow
            key={field.id}
            fieldId={field.id}
            fieldName={field.name}
            mapped={formMapping[field.id] ?? null}
            onFieldClick={handleFieldClick}
            onClearField={handleClearField}
          />
        ))}
      </ul>
    </section>
  );
});
