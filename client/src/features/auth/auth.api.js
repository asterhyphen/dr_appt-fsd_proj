import httpClient from '../../shared/api/httpClient';

export async function loginPatient(credentials) {
  const { data } = await httpClient.post('/auth/login', credentials);
  return data;
}

export async function registerPatient(payload) {
  const { data } = await httpClient.post('/auth/register', payload);
  return data;
}
