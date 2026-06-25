import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import EmployeePortal from './pages/EmployeePortal';
import NewTicketPage from './pages/NewTicketPage';
import TicketDetailEmployee from './pages/TicketDetailEmployee';
import AgentDesk from './pages/AgentDesk';
import TicketDetailAgent from './pages/TicketDetailAgent';
import ManagerDashboard from './pages/ManagerDashboard';
import { useAuth } from './context/AuthContext';

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const redirect =
    user.role === 'employee' ? '/portal' : user.role === 'manager' ? '/dashboard' : '/desk';
  return <Navigate to={redirect} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route
        path="/portal"
        element={
          <ProtectedRoute roles={['employee']}>
            <EmployeePortal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/portal/new"
        element={
          <ProtectedRoute roles={['employee']}>
            <NewTicketPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/portal/tickets/:id"
        element={
          <ProtectedRoute roles={['employee']}>
            <TicketDetailEmployee />
          </ProtectedRoute>
        }
      />

      <Route
        path="/desk"
        element={
          <ProtectedRoute roles={['staff', 'manager']}>
            <AgentDesk />
          </ProtectedRoute>
        }
      />
      <Route
        path="/desk/tickets/:id"
        element={
          <ProtectedRoute roles={['staff', 'manager']}>
            <TicketDetailAgent />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={['manager']}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
