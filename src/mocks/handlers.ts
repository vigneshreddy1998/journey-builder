import { http, HttpResponse } from 'msw';
import { MOCK_BLUEPRINT_GRAPH } from './mockGraph';

export const handlers = [
  http.get('*/action-blueprint-graph-get', () => {
    return HttpResponse.json(MOCK_BLUEPRINT_GRAPH);
  }),
];
