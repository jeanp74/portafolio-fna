import { http } from './http.js';

export const authService = {
  login(credentials) {
    return http('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
  me() {
    return http('/api/auth/me');
  },
};
