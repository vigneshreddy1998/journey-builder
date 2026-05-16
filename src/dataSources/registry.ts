import type { DataSource, DataSourceContext, DataSourceGroup } from '../types';
import { directParentFormsSource } from './directParentForms';
import { transitiveAncestorFormsSource } from './transitiveAncestorForms';
import { actionPropertiesSource, clientOrgPropertiesSource } from './globalProperties';

/**
 * The data source registry.
 *
 * To add a new data source:
 *   1. Create a file in src/dataSources/ implementing the DataSource interface
 *   2. Import it here and append to this array
 *   No other changes are required.
 *
 * Order determines display order in the modal.
 */
export const DATA_SOURCE_REGISTRY: DataSource[] = [
  directParentFormsSource,
  transitiveAncestorFormsSource,
  actionPropertiesSource,
  clientOrgPropertiesSource,
];

/**
 * Resolves all available data source groups for a given form context.
 * Filters out empty groups (sources with no relevant fields).
 */
export function resolveDataSourceGroups(context: DataSourceContext): DataSourceGroup[] {
  return DATA_SOURCE_REGISTRY.flatMap((source) => source.getGroups(context)).filter(
    (group) => group.fields.length > 0,
  );
}
