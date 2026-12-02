import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test } from 'vitest';
import { AuthProvider } from '../src/shared/auth/AuthContext';
import { ProtectedRoute } from '../src/shared/auth/ProtectedRoute';

describe('ProtectedRoute (F8)', () => {
  test('redirects to /login when no token is present', () => {
    localStorage.clear();

    render(
      <MemoryRouter initialEntries={['/appointments']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login screen</div>} />
            <Route
              path="/appointments"
              element={
                <ProtectedRoute>
                  <div>Private appointments</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Login screen')).toBeInTheDocument();
    expect(screen.queryByText('Private appointments')).not.toBeInTheDocument();
  });
});
