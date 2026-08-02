import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function ProjectDetail() {
  return (
    <div>
      <PageHeader title="Project Detail" />
      <Loader label="Built in Phase 2…" />
    </div>
  );
}
