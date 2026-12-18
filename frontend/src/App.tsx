import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth, RequireRole } from '@/components/auth/RouteGuards';
import { AppShell } from '@/components/layout/AppShell';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LoginPage } from '@/features/auth/LoginPage';
import { MembersPage } from '@/features/members/MembersPage';
import { PdiPage } from '@/features/pdi/PdiPage';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route path="/pdi" element={<PdiPage />} />

                <Route element={<RequireRole allowedRoles={['ADMIN']} />}>
                  <Route path="/membros" element={<MembersPage />} />
                </Route>

                <Route path="/" element={<Navigate to="/pdi" replace />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/pdi" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
