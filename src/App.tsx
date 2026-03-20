import { HashRouter, Routes, Route } from 'react-router-dom';
import { ActionsProvider } from '@/context/ActionsContext';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import SchadenskategorienPage from '@/pages/SchadenskategorienPage';
import StrassenschadenmeldungPage from '@/pages/StrassenschadenmeldungPage';

export default function App() {
  return (
    <HashRouter>
      <ActionsProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="schadenskategorien" element={<SchadenskategorienPage />} />
            <Route path="straßenschadenmeldung" element={<StrassenschadenmeldungPage />} />
            <Route path="admin" element={<AdminPage />} />
          </Route>
        </Routes>
      </ActionsProvider>
    </HashRouter>
  );
}
