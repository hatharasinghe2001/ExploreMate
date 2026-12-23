import api from './api';

export async function login(username, password) {
  const { data } = await api.post('/auth/login', { username, password });
  return data; // { token, user }
}

export async function getMe() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function changePassword(currentPassword, newPassword) {
  const { data } = await api.put('/auth/password', { currentPassword, newPassword });
  return data;
}
