import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function AdminDashboard() {
  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Overview of interns, projects and tasks" />
      <Loader label="Dashboard widgets arrive in Phase 5…" />
    </div>
  );
}
