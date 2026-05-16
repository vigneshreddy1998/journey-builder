import type { DataSource, DataSourceContext, DataSourceGroup } from '../types';
import { getDirectParents } from '../utils/dagUtils';

export const directParentFormsSource: DataSource = {
  id: 'direct-parent-forms',
  label: 'Direct Parent Forms',

  getGroups({ targetFormId, graph }: DataSourceContext): DataSourceGroup[] {
    return getDirectParents(targetFormId, graph).map((form) => ({
      id: form.id,
      label: form.name,
      fields: form.fields.map((f) => ({
        id: f.id,
        name: f.name,
        sourceId: form.id,
        sourceLabel: form.name,
      })),
    }));
  },
};
