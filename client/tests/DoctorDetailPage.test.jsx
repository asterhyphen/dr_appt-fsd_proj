import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import * as appointmentsApi from '../src/features/appointments/appointments.api';
import * as doctorsApi from '../src/features/doctors/doctors.api';
import { DoctorDetailPage } from '../src/features/doctors/DoctorDetailPage';
import { AuthProvider } from '../src/shared/auth/AuthContext';

function renderDoctorDetail() {
  localStorage.setItem('drappt_token', 'valid-token');
  localStorage.setItem(
    'drappt_user',
    JSON.stringify({ id: 'u1', name: 'Asha Verma', email: 'asha@example.com' })
  );

  return render(
    <MemoryRouter initialEntries={['/doctors/doc-1']}>
      <AuthProvider>
        <Routes>
          <Route path="/doctors/:id" element={<DoctorDetailPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('DoctorDetailPage', () => {
  const sampleDoctor = {
    id: 'doc-1',
    name: 'Dr. Ananya Rao',
    specialty: 'Cardiology',
    experienceYears: 14
  };

  test('displays free and taken slots and books a selected free slot', async () => {
    const user = userEvent.setup();
    const slotsSpy = vi
      .spyOn(doctorsApi, 'fetchDoctorSlots')
      .mockResolvedValueOnce({
        doctor: sampleDoctor,
        date: '2026-12-10',
        slots: [
          { time: '10:00', status: 'taken', available: false },
          { time: '11:00', status: 'free', available: true }
        ]
      })
      .mockResolvedValueOnce({
        doctor: sampleDoctor,
        date: '2026-12-10',
        slots: [
          { time: '10:00', status: 'taken', available: false },
          { time: '11:00', status: 'taken', available: false }
        ]
      });

    const bookSpy = vi.spyOn(appointmentsApi, 'bookAppointment').mockResolvedValueOnce({
      id: 'appt-1',
      doctorId: 'doc-1',
      date: '2026-12-10',
      time: '11:00',
      status: 'booked'
    });

    renderDoctorDetail();

    expect(await screen.findByText('Dr. Ananya Rao')).toBeInTheDocument();

    const takenBtn = screen.getByRole('button', { name: /10:00/i });
    const freeBtn = screen.getByRole('button', { name: /11:00/i });
    expect(takenBtn).toBeDisabled();
    expect(freeBtn).toBeEnabled();

    await user.click(freeBtn);
    await user.click(screen.getByRole('button', { name: 'Book appointment' }));

    expect(bookSpy).toHaveBeenCalledWith(
      expect.objectContaining({ doctorId: 'doc-1', time: '11:00' })
    );
    expect(await screen.findByRole('status')).toHaveTextContent(/Appointment confirmed/i);

    slotsSpy.mockRestore();
    bookSpy.mockRestore();
  });

  test('renders inline error alert when slot returns 409 conflict', async () => {
    const user = userEvent.setup();
    const slotsSpy = vi.spyOn(doctorsApi, 'fetchDoctorSlots').mockResolvedValue({
      doctor: sampleDoctor,
      date: '2026-12-10',
      slots: [{ time: '11:00', status: 'free', available: true }]
    });

    const bookSpy = vi.spyOn(appointmentsApi, 'bookAppointment').mockRejectedValueOnce({
      response: { data: { error: 'Slot already booked' } }
    });

    renderDoctorDetail();

    const freeBtn = await screen.findByRole('button', { name: /11:00/i });
    await user.click(freeBtn);
    await user.click(screen.getByRole('button', { name: 'Book appointment' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Slot already booked');

    slotsSpy.mockRestore();
    bookSpy.mockRestore();
  });
});
