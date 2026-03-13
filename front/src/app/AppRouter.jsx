import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/AppShell.jsx';
import { ProtectedRoute } from '../components/ProtectedRoute.jsx';
import { ConsignacionDetallePage } from '../pages/ConsignacionDetallePage.jsx';
import { ConsignacionesPage } from '../pages/ConsignacionesPage.jsx';
import { DashboardPage } from '../pages/DashboardPage.jsx';
import { ImportarConsignacionesPage } from '../pages/ImportarConsignacionesPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { NuevaConsignacionPage } from '../pages/NuevaConsignacionPage.jsx';
import { PerfilPage } from '../pages/PerfilPage.jsx';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="consignaciones" element={<ConsignacionesPage />} />
        <Route path="consignaciones/nueva" element={<NuevaConsignacionPage />} />
        <Route path="consignaciones/importar" element={<ImportarConsignacionesPage />} />
        <Route path="consignaciones/:id" element={<ConsignacionDetallePage />} />
        <Route path="perfil" element={<PerfilPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
