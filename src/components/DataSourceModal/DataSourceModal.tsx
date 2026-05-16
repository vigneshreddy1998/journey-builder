import { useState } from 'react';
import type { DataSourceGroup, DataSourceField, DataElementRef } from '../../types';
import { useFocusTrap, useEscapeKey } from '../../hooks';
import styles from './DataSourceModal.module.css';

interface DataSourceModalProps {
  groups: DataSourceGroup[];
  onSelect: (ref: DataElementRef) => void;
  onCancel: () => void;
}

export function DataSourceModal({ groups, onSelect, onCancel }: DataSourceModalProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<DataSourceField | null>(null);
  const [search, setSearch] = useState('');

  const focusRef = useFocusTrap<HTMLDivElement>();
  useEscapeKey(onCancel);

  function toggleGroup(groupId: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      next.has(groupId) ? next.delete(groupId) : next.add(groupId);
      return next;
    });
  }

  function handleConfirm() {
    if (!selected) return;
    onSelect({
      sourceId: selected.sourceId,
      sourceLabel: selected.sourceLabel,
      fieldId: selected.id,
      fieldName: selected.name,
    });
  }

  const query = search.toLowerCase().trim();

  const filteredGroups = groups
    .map((group) => ({
      ...group,
      fields: query
        ? group.fields.filter(
            (f) =>
              f.name.toLowerCase().includes(query) ||
              group.label.toLowerCase().includes(query),
          )
        : group.fields,
    }))
    .filter((g) => g.fields.length > 0);

  return (
    <div
      className={styles.overlay}
      onClick={onCancel}
      role="presentation"
      aria-label="Dismiss modal"
    >
      <div
        ref={focusRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="modal-title" className={styles.title}>
          Select data element to map
        </h3>

        <div className={styles.body}>
          {/* ── Left: data source tree ── */}
          <div className={styles.tree}>
            <p className={styles.treeHeading}>Available data</p>
            <div className={styles.search}>
              <span className={styles.searchIcon} aria-hidden="true">🔍</span>
              <input
                className={styles.searchInput}
                type="search"
                placeholder="Search fields…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search available fields"
              />
            </div>

            {filteredGroups.length === 0 ? (
              <p style={{ padding: '16px 18px', fontSize: 13, color: 'var(--text-subtle)' }}>
                No fields match "{search}"
              </p>
            ) : (
              <ul className={styles.groupList} role="tree" aria-label="Data sources">
                {filteredGroups.map((group) => {
                  const isExpanded = expandedGroups.has(group.id);
                  return (
                    <li key={group.id} role="treeitem" aria-expanded={isExpanded}>
                      <button
                        className={styles.groupBtn}
                        onClick={() => toggleGroup(group.id)}
                        aria-expanded={isExpanded}
                      >
                        <em className={styles.chevron} aria-hidden="true">
                          {isExpanded ? '∨' : '>'}
                        </em>
                        {group.label}
                      </button>

                      {isExpanded && (
                        <ul className={styles.fieldList} role="group">
                          {group.fields.map((field) => (
                            <li key={field.id} role="treeitem">
                              <button
                                className={`${styles.fieldBtn} ${
                                  selected?.id === field.id ? styles.selectedField : ''
                                }`}
                                onClick={() => setSelected(field)}
                                aria-selected={selected?.id === field.id}
                              >
                                {field.name}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* ── Right: selection preview ── */}
          <div className={styles.preview} aria-live="polite" aria-label="Selected field preview">
            {selected ? (
              <div className={styles.previewContent}>
                <p className={styles.previewLabel}>Selected</p>
                <p className={styles.previewSource}>{selected.sourceLabel}</p>
                <p className={styles.previewField}>{selected.name}</p>
              </div>
            ) : (
              <p className={styles.previewEmpty}>Select a field from the list</p>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onCancel}>
            CANCEL
          </button>
          <button
            className={styles.selectBtn}
            onClick={handleConfirm}
            disabled={!selected}
            aria-disabled={!selected}
          >
            SELECT
          </button>
        </div>
      </div>
    </div>
  );
}
