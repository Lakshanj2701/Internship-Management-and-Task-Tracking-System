import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function InternList() {
  return (
    <div>
      <PageHeader title="Interns" subtitle="Manage intern accounts" />
      <Loader label="Built in Phase 2…" />
    </div>
  );
}
