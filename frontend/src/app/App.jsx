import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from '../components/AppShell';
import GatekeeperDashboard from '../screens/GatekeeperDashboard';
import IncidentDetailScreen from '../screens/IncidentDetailScreen';
import LiveMapScreen from '../screens/LiveMapScreen';
import SupervisorDashboard from '../screens/SupervisorDashboard';
import { useRoleMode } from '../hooks/useRoleMode';

function DefaultRoute({ path }) {
  return <Navigate replace to={path} />;
}

function App() {
  const { role, setRole, roleConfig } = useRoleMode();

  return (
    <Routes>
      <Route
        element={<AppShell role={role} setRole={setRole} roleConfig={roleConfig} />}
      >
        <Route index element={<DefaultRoute path={roleConfig.homePath} />} />
        <Route path="/porteiro" element={<GatekeeperDashboard roleConfig={roleConfig} />} />
        <Route path="/mapa" element={<LiveMapScreen />} />
        <Route
          path="/ocorrencias/:id"
          element={<IncidentDetailScreen role={role} roleConfig={roleConfig} />}
        />
        <Route path="/supervisor" element={<SupervisorDashboard />} />
      </Route>
      <Route path="*" element={<Navigate replace to={roleConfig.homePath} />} />
    </Routes>
  );
}

export default App;
