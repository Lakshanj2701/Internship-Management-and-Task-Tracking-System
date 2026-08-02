import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ClipboardList, MessageSquarePlus } from 'lucide-react';
import { workLogApi } from '../../api/workLogApi';
import { internApi } from '../../api/internApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import Pagination from '../../components/ui/Pagination';
import { extractError } from '../../utils/errorHandler';
import { formatDate } from '../../utils/formatters';

const selectClasses =
  'rounded-full border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100';

const REVIEWED_OPTIONS = [
  { value: '', label: 'All logs' },
  { value: 'false', label: 'Unreviewed' },
  { value: 'true', label: 'Reviewed' },
];

export default function WorkLogReview() {
  const [internId, setInternId] = useState('');
  const [reviewed, setReviewed] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const [commentTarget, setCommentTarget] = useState(null);

  const { data: internPage } = useApi(() => internApi.list({ active: true, size: 100 }), []);

  const { data, loading, error, refetch } = useApi(
    () =>
      workLogApi.listAll({
        internId: internId || undefined,
        reviewed: reviewed === '' ? undefined : reviewed === 'true',
        from: from || undefined,
        to: to || undefined,
        page,
        size: 10,
        sortBy: 'logDate',
        sortDir: 'desc',
      }),
    [internId, reviewed, from, to, page]
  );

  return (
    <div>
      <PageHeader title="Work Log Review" subtitle="Review daily logs and leave feedback" />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select className={selectClasses} value={internId} onChange={(e) => { setInternId(e.target.value); setPage(0); }}>
          <option value="">All interns</option>
          {(internPage?.content || []).map((i) => (
            <option key={i.id} value={i.id}>{i.fullName}</option>
          ))}
        </select>
        <select className={selectClasses} value={reviewed} onChange={(e) => { setReviewed(e.target.value); setPage(0); }}>
          {REVIEWED_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <input
          type="date"
          value={from}
          onChange={(e) => { setFrom(e.target.value); setPage(0); }}
          className="rounded-full border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        <span className="text-ink-300">to</span>
        <input
          type="date"
          value={to}
          onChange={(e) => { setTo(e.target.value); setPage(0); }}
          className="rounded-full border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
      </div>

      {loading && <Loader />}
      {!loading && error && <ErrorState message={error} onRetry={refetch} />}
      {!loading && !error && data && data.content.length === 0 && (
        <EmptyState icon={ClipboardList} title="No work logs found" message="Try adjusting your filters." />
      )}
      {!loading && !error && data && data.content.length > 0 && (
        <>
          <div className="space-y-3">
            {data.content.map((log) => (
              <div key={log.id} className="rounded-2xl bg-white p-5 shadow-soft">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <p className="font-display text-sm font-semibold text-ink-900">{formatDate(log.logDate)}</p>
                    <span className="text-xs text-ink-400">{log.hoursWorked}h logged</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        log.reviewed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {log.reviewed ? 'Reviewed' : 'Pending'}
                    </span>
                  </div>
                  {!log.reviewed && (
                    <Button size="sm" onClick={() => setCommentTarget(log)}>
                      <MessageSquarePlus size={14} />
                      Add Comment
                    </Button>
                  )}
                </div>
                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <LogField label="Completed Work" value={log.completedWork} />
                  <LogField label="Current Work" value={log.currentWork} />
                  {log.challenges && <LogField label="Challenges" value={log.challenges} />}
                  <LogField label="Next Day Plan" value={log.nextDayPlan} />
                </dl>
                {log.reviewed && log.supervisorComment && (
                  <div className="mt-3 rounded-xl bg-ink-50 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Your comment</p>
                    <p className="mt-1 text-sm text-ink-700">{log.supervisorComment}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={setPage} />
        </>
      )}

      <CommentModal log={commentTarget} onClose={() => setCommentTarget(null)} onSuccess={() => { setCommentTarget(null); refetch(); }} />
    </div>
  );
}

function LogField({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-300">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-ink-700">{value}</dd>
    </div>
  );
}

function CommentModal({ log, onClose, onSuccess }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(values) {
    try {
      await workLogApi.comment(log.id, values.comment);
      toast.success('Comment added, log marked as reviewed');
      reset();
      onSuccess();
    } catch (err) {
      toast.error(extractError(err).message);
    }
  }

  return (
    <Modal open={Boolean(log)} onClose={onClose} title={`Comment — ${log ? formatDate(log.logDate) : ''}`}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField
          label="Comment"
          as="textarea"
          required
          registration={register('comment', { required: 'Comment is required' })}
          error={errors.comment}
          className="mb-6"
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" loading={isSubmitting}>Submit Comment</Button>
        </div>
      </form>
    </Modal>
  );
}
