import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function MyTasks() {
  return (
    <div>
      <PageHeader title="My Tasks" />
      <Loader label="Built in Phase 3…" />
    </div>
  );
}
