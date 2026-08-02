import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function TaskList() {
  return (
    <div>
      <PageHeader title="Tasks" subtitle="Track and assign work" />
      <Loader label="Built in Phase 3…" />
    </div>
  );
}
