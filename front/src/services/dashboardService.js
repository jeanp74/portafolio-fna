import { http } from './http.js';

export const dashboardService = {
  summary() {
    return http('/api/dashboard/summary');
  },
};
