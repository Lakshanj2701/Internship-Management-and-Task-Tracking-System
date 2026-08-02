import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function MyWorkLogs() {
  return (
    <div>
      <PageHeader title="My Work Logs" />
      <Loader label="Built in Phase 4…" />
    </div>
  );
}
