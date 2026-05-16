import type { DataSource, DataSourceGroup } from '../types';

export const actionPropertiesSource: DataSource = {
  id: 'action-properties',
  label: 'Action Properties',

  getGroups(): DataSourceGroup[] {
    return [
      {
        id: 'action-properties',
        label: 'Action Properties',
        fields: [
          { id: 'ap-action_id',   name: 'action_id',   sourceId: 'action-properties', sourceLabel: 'Action Properties' },
          { id: 'ap-action_type', name: 'action_type', sourceId: 'action-properties', sourceLabel: 'Action Properties' },
          { id: 'ap-created_at',  name: 'created_at',  sourceId: 'action-properties', sourceLabel: 'Action Properties' },
          { id: 'ap-updated_at',  name: 'updated_at',  sourceId: 'action-properties', sourceLabel: 'Action Properties' },
        ],
      },
    ];
  },
};

export const clientOrgPropertiesSource: DataSource = {
  id: 'client-org-properties',
  label: 'Client Organisation Properties',

  getGroups(): DataSourceGroup[] {
    return [
      {
        id: 'client-org-properties',
        label: 'Client Organisation Properties',
        fields: [
          { id: 'co-org_id',    name: 'org_id',    sourceId: 'client-org-properties', sourceLabel: 'Client Organisation Properties' },
          { id: 'co-org_name',  name: 'org_name',  sourceId: 'client-org-properties', sourceLabel: 'Client Organisation Properties' },
          { id: 'co-org_email', name: 'org_email', sourceId: 'client-org-properties', sourceLabel: 'Client Organisation Properties' },
          { id: 'co-plan',      name: 'plan',      sourceId: 'client-org-properties', sourceLabel: 'Client Organisation Properties' },
        ],
      },
    ];
  },
};
