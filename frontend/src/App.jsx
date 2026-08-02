import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/routing/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import Loader from './components/ui/Loader';
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import { Role } from './utils/constants';

import AdminDashboard from './pages/admin/AdminDashboard';
import InternList from './pages/admin/InternList';
import InternDetail from './pages/admin/InternDetail';
import ProjectList from './pages/admin/ProjectList';
import ProjectDetail from './pages/admin/ProjectDetail';
import TaskList from './pages/admin/TaskList';
import TaskDetail from './pages/admin/TaskDetail';
import WorkLogReview from './pages/admin/WorkLogReview';

import InternDashboard from './pages/intern/InternDashboard';
import MyTasks from './pages/intern/MyTasks';
import MyTaskDetail from './pages/intern/MyTaskDetail';
import MyProjects from './pages/intern/MyProjects';
import MyWorkLogs from './pages/intern/MyWorkLogs';
import MyProfile from './pages/intern/MyProfile';

function RoleRedirect() {
  const { user } = useAuth();
  return <Navigate to={user?.role === Role.ADMIN ? '/admin' : '/intern'} replace />;
}

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return <Loader fullPage label="Loading…" />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute allowedRoles={[Role.ADMIN, Role.INTERN]} />}>
        <Route path="/" element={<RoleRedirect />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[Role.ADMIN]} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/interns" element={<InternList />} />
          <Route path="/admin/interns/:id" element={<InternDetail />} />
          <Route path="/admin/projects" element={<ProjectList />} />
          <Route path="/admin/projects/:id" element={<ProjectDetail />} />
          <Route path="/admin/tasks" element={<TaskList />} />
          <Route path="/admin/tasks/:id" element={<TaskDetail />} />
          <Route path="/admin/worklogs" element={<WorkLogReview />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[Role.INTERN]} />}>
        <Route element={<AppLayout />}>
          <Route path="/intern" element={<InternDashboard />} />
          <Route path="/intern/tasks" element={<MyTasks />} />
          <Route path="/intern/tasks/:id" element={<MyTaskDetail />} />
          <Route path="/intern/projects" element={<MyProjects />} />
          <Route path="/intern/worklogs" element={<MyWorkLogs />} />
          <Route path="/intern/profile" element={<MyProfile />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
