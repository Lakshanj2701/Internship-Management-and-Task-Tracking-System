import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ClipboardList, Pencil } from 'lucide-react';
import { workLogApi } from '../../api/workLogApi';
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
import { formatDate, todayIso } from '../../utils/formatters';

export default function MyWorkLogs() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const [editTarget, setEditTarget] = useState(null);

  const { data, loading, error, refetch } = useApi(
    () => workLogApi.my({ from: from || undefined, to: to || undefined, page, size: 10, sortBy: 'logDate', sortDir: 'desc' }),
    [from, to, page]
  );

  return (
    <div>
      <PageHeader title="My Work Logs" subtitle="Record your daily progress" />

      <CreateLogForm onCreated={refetch} />

      <div className="mb-4 mt-8 flex flex-wrap items-center gap-3">
        <h3 className="font-display text-base font-semibold text-ink-900">History</h3>
        <div className="ml-auto flex items-center gap-2">
          <input
            type="date"
            value={from}
            onChange={(e) => { setFrom(e.target.value); setPage(0); }}
            className="rounded-full border border-ink-200 bg-white px-3.5 py-1.5 text-sm text-ink-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <span className="text-ink-300">to</span>
          <input
            type="date"
            value={to}
            onChange={(e) => { setTo(e.target.value); setPage(0); }}
            className="rounded-full border border-ink-200 bg-white px-3.5 py-1.5 text-sm text-ink-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      {loading && <Loader />}
      {!loading && error && <ErrorState message={error} onRetry={refetch} />}
      {!loading && !error && data && data.content.length === 0 && (
        <EmptyState icon={ClipboardList} title="No work logs yet" message="Add your first daily log above." />
      )}
      {!loading && !error && data && data.content.length > 0 && (
        <>
          <div className="space-y-3">
            {data.content.map((log) => (
              <div key={log.id} className="rounded-2xl bg-white p-5 shadow-soft">
                <div className="mb-3 flex items-center justify-between">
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
                    <Button size="sm" variant="outline" onClick={() => setEditTarget(log)}>
                      <Pencil size={13} />
                      Edit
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
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Supervisor comment</p>
                    <p className="mt-1 text-sm text-ink-700">{log.supervisorComment}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={setPage} />
        </>
      )}

      <EditLogModal log={editTarget} onClose={() => setEditTarget(null)} onSuccess={() => { setEditTarget(null); refetch(); }} />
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

function CreateLogForm({ onCreated }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { logDate: todayIso() } });

  async function onSubmit(values) {
    try {
      await workLogApi.create({ ...values, hoursWorked: Number(values.hoursWorked) });
      toast.success('Work log added');
      reset({ logDate: todayIso(), completedWork: '', currentWork: '', challenges: '', hoursWorked: '', nextDayPlan: '' });
      onCreated();
    } catch (err) {
      const { message, fieldErrors } = extractError(err);
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, msg]) => setError(field, { message: msg }));
      } else if (err?.response?.status === 409) {
        toast.error('You have already submitted a log for this date.');
      } else {
        toast.error(message);
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-2xl bg-white p-6 shadow-soft">
      <h3 className="mb-4 font-display text-base font-semibold text-ink-900">Add Today&apos;s Log</h3>
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Date"
          type="date"
          required
          registration={register('logDate', { required: 'Date is required' })}
          error={errors.logDate}
        />
        <FormField
          label="Hours Worked"
          type="number"
          step="0.5"
          min="0"
          max="24"
          required
          registration={register('hoursWorked', {
            required: 'Hours worked is required',
            min: { value: 0.01, message: 'Must be greater than 0' },
            max: { value: 24, message: 'Cannot exceed 24 hours' },
          })}
          error={errors.hoursWorked}
        />
      </div>
      <FormField
        label="Completed Work"
        as="textarea"
        required
        registration={register('completedWork', { required: 'Completed work is required' })}
        error={errors.completedWork}
        className="mb-4"
      />
      <FormField
        label="Current Work"
        as="textarea"
        required
        registration={register('currentWork', { required: 'Current work is required' })}
        error={errors.currentWork}
        className="mb-4"
      />
      <FormField label="Challenges" as="textarea" registration={register('challenges')} error={errors.challenges} className="mb-4" />
      <FormField
        label="Next Day Plan"
        as="textarea"
        required
        registration={register('nextDayPlan', { required: 'Next day plan is required' })}
        error={errors.nextDayPlan}
        className="mb-5"
      />
      <Button type="submit" loading={isSubmitting}>
        Add Log
      </Button>
    </form>
  );
}

function EditLogModal({ log, onClose, onSuccess }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    values: log
      ? {
          completedWork: log.completedWork,
          currentWork: log.currentWork,
          challenges: log.challenges || '',
          hoursWorked: log.hoursWorked,
          nextDayPlan: log.nextDayPlan,
        }
      : undefined,
  });

  async function onSubmit(values) {
    try {
      await workLogApi.update(log.id, { ...values, hoursWorked: Number(values.hoursWorked) });
      toast.success('Work log updated');
      reset();
      onSuccess();
    } catch (err) {
      const { message, fieldErrors } = extractError(err);
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, msg]) => setError(field, { message: msg }));
      } else {
        toast.error(message);
      }
    }
  }

  return (
    <Modal open={Boolean(log)} onClose={onClose} title={`Edit Log — ${log ? formatDate(log.logDate) : ''}`}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField
          label="Hours Worked"
          type="number"
          step="0.5"
          min="0"
          max="24"
          required
          registration={register('hoursWorked', {
            required: 'Hours worked is required',
            min: { value: 0.01, message: 'Must be greater than 0' },
            max: { value: 24, message: 'Cannot exceed 24 hours' },
          })}
          error={errors.hoursWorked}
          className="mb-4"
        />
        <FormField
          label="Completed Work"
          as="textarea"
          required
          registration={register('completedWork', { required: 'Completed work is required' })}
          error={errors.completedWork}
          className="mb-4"
        />
        <FormField
          label="Current Work"
          as="textarea"
          required
          registration={register('currentWork', { required: 'Current work is required' })}
          error={errors.currentWork}
          className="mb-4"
        />
        <FormField label="Challenges" as="textarea" registration={register('challenges')} error={errors.challenges} className="mb-4" />
        <FormField
          label="Next Day Plan"
          as="textarea"
          required
          registration={register('nextDayPlan', { required: 'Next day plan is required' })}
          error={errors.nextDayPlan}
          className="mb-6"
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" loading={isSubmitting}>Save Changes</Button>
        </div>
      </form>
    </Modal>
  );
}
