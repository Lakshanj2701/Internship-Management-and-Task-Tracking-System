import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function MyTaskDetail() {
  return (
    <div>
      <PageHeader title="Task Detail" />
      <Loader label="Built in Phase 3…" />
    </div>
  );
}
