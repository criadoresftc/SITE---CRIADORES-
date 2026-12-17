import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth, RequireRole } from '@/components/auth/RouteGuards';
import { AppShell } from '@/components/layout/AppShell';
import { AuthProvider } from '@/contexts/AuthContext';
import { LoginPage } from '@/features/auth/LoginPage';
import { MembersPage } from '@/features/members/MembersPage';
import { PdmPage } from '@/features/pdm/PdmPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<RequireAuth />}>
            <Route element={<AppShell />}>
              <Route path="/pdm" element={<PdmPage />} />

              <Route element={<RequireRole allowedRoles={['ADMIN']} />}>
                <Route path="/membros" element={<MembersPage />} />
              </Route>

              <Route path="/" element={<Navigate to="/pdm" replace />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/pdm" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
