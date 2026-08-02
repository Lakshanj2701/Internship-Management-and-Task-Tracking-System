import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function MyProjects() {
  return (
    <div>
      <PageHeader title="My Projects" />
      <Loader label="Built in Phase 2…" />
    </div>
  );
}
