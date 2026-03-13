import { http } from './http.js';

export const userService = {
  profile() {
    return http('/api/users/profile');
  },
  update(payload) {
    return http('/api/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
