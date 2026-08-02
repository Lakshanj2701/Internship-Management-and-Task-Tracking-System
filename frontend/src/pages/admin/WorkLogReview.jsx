import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';

export default function WorkLogReview() {
  return (
    <div>
      <PageHeader title="Work Log Review" subtitle="Review daily logs and leave feedback" />
      <Loader label="Built in Phase 4…" />
    </div>
  );
}
