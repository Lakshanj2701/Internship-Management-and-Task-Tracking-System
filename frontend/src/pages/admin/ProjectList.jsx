import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function ProjectList() {
  return (
    <div>
      <PageHeader title="Projects" subtitle="Manage projects and assignments" />
      <Loader label="Built in Phase 2…" />
    </div>
  );
}
