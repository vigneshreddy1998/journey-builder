import type { DataSource, DataSourceContext, DataSourceGroup } from '../types';
import { getTransitiveAncestors } from '../utils/dagUtils';

export const transitiveAncestorFormsSource: DataSource = {
  id: 'transitive-ancestor-forms',
  label: 'Transitive Ancestor Forms',

  getGroups({ targetFormId, graph }: DataSourceContext): DataSourceGroup[] {
    return getTransitiveAncestors(targetFormId, graph).map((form) => ({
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
