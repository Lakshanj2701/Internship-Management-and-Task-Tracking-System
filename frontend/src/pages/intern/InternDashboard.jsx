import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function InternDashboard() {
  return (
    <div>
      <PageHeader title="My Dashboard" subtitle="Your tasks, projects and work logs at a glance" />
      <Loader label="Dashboard widgets arrive in Phase 5…" />
    </div>
  );
}
