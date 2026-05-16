import { memo } from 'react';
import type { Form } from '../../types';
import styles from './FormList.module.css';

interface FormListProps {
  forms: Form[];
  selectedFormId: string | null;
  onSelectForm: (formId: string) => void;
}

export const FormList = memo(function FormList({
  forms,
  selectedFormId,
  onSelectForm,
}: FormListProps) {
  return (
    <aside className={styles.sidebar} aria-label="Form list">
      <h2 className={styles.heading}>Forms</h2>
      <ul className={styles.list} role="listbox" aria-label="Select a form">
        {forms.map((form) => {
          const isSelected = form.id === selectedFormId;
          return (
            <li key={form.id} role="option" aria-selected={isSelected}>
              <button
                className={`${styles.item} ${isSelected ? styles.active : ''}`}
                onClick={() => onSelectForm(form.id)}
              >
                <span className={styles.formIcon} aria-hidden="true">⊞</span>
                <span className={styles.formName}>{form.name}</span>
                <span className={styles.badge}>{form.fields.length}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
});
