import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import { AuthPage } from '../src/features/auth/AuthPage';
import * as authApi from '../src/features/auth/auth.api';
import { AuthProvider } from '../src/shared/auth/AuthContext';

function renderAuth(initialPath = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/doctors" element={<div>Doctors directory</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('AuthPage', () => {
  test('validates short passwords inline before submitting', async () => {
    const user = userEvent.setup();
    renderAuth();

    await user.type(screen.getByLabelText(/email address/i), 'asha@example.com');
    await user.type(screen.getByLabelText(/password/i), '123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Password must be at least 6 characters');
  });

  test('switches to create account, registers patient, stores JWT, and navigates to /doctors', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authApi, 'registerPatient').mockResolvedValueOnce({
      token: 'jwt-token-123',
      user: { id: 'u1', name: 'Asha Verma', email: 'asha@example.com' }
    });

    renderAuth();

    await user.click(screen.getByRole('tab', { name: 'Create account' }));
    await user.type(screen.getByLabelText(/full name/i), 'Asha Verma');
    await user.type(screen.getByLabelText(/email address/i), 'asha@example.com');
    await user.type(screen.getByLabelText(/password/i), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(spy).toHaveBeenCalledWith({
      name: 'Asha Verma',
      email: 'asha@example.com',
      password: 'secret123'
    });
    expect(localStorage.getItem('drappt_token')).toBe('jwt-token-123');
    expect(await screen.findByText('Doctors directory')).toBeInTheDocument();

    spy.mockRestore();
  });
});
