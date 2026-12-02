import httpClient from '../../shared/api/httpClient';

export async function bookAppointment({ doctorId, date, time }) {
  const { data } = await httpClient.post('/appointments', { doctorId, date, time });
  return data.appointment;
}

export async function fetchMyAppointments() {
  const { data } = await httpClient.get('/appointments/me');
  return data.appointments;
}

export async function cancelAppointment(appointmentId) {
  const { data } = await httpClient.patch(`/appointments/${appointmentId}/cancel`);
  return data.appointment;
}
