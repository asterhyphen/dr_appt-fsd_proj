import httpClient from '../../shared/api/httpClient';

export async function fetchDoctors(specialty = '') {
  const params = specialty && specialty !== 'all' ? { specialty } : {};
  const { data } = await httpClient.get('/doctors', { params });
  return data;
}

export async function fetchDoctorSlots({ doctorId, date }) {
  const { data } = await httpClient.get(`/doctors/${doctorId}/slots`, {
    params: { date }
  });
  return data;
}
