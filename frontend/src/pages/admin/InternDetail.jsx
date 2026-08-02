import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeft, ListChecks, ClipboardList, Pencil } from 'lucide-react';
import { internApi } from '../../api/internApi';
import { taskApi } from '../../api/taskApi';
import { workLogApi } from '../../api/workLogApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import StatusBadge from '../../components/ui/StatusBadge';
import { extractError } from '../../utils/errorHandler';
import { formatDate } from '../../utils/formatters';

const ACTIVE_STATUS_COLORS = { ACTIVE: 'bg-emerald-100 text-emerald-700', INACTIVE: 'bg-ink-100 text-ink-500' };
const ACTIVE_STATUS_LABELS = { ACTIVE: 'Active', INACTIVE: 'Inactive' };

export default function InternDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);

  const { data: intern, loading, error, refetch, setData } = useApi(() => internApi.getById(id), [id]);

  const { data: taskPage } = useApi(
    () => taskApi.list({ internId: id, page: 0, size: 5, sortBy: 'deadline', sortDir: 'asc' }),
    [id]
  );

  const { data: logPage } = useApi(
    () => workLogApi.listAll({ internId: id, page: 0, size: 5, sortBy: 'logDate', sortDir: 'desc' }),
    [id]
  );

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!intern) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate('/admin/interns')}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-400 hover:text-ink-700"
      >
        <ArrowLeft size={15} />
        Back to interns
      </button>

      <PageHeader
        title={intern.fullName}
        subtitle={intern.email}
        actions={
          <StatusBadge
            status={intern.active ? 'ACTIVE' : 'INACTIVE'}
            colorMap={ACTIVE_STATUS_COLORS}
            labelMap={ACTIVE_STATUS_LABELS}
          />
        }
      />

      <div className="rounded-2xl bg-white p-6 shadow-soft">
        {editing ? (
          <EditProfileForm
            intern={intern}
            onCancel={() => setEditing(false)}
            onSuccess={(updated) => {
              setData(updated);
              setEditing(false);
            }}
          />
        ) : (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-ink-900">Profile</h3>
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
                <Pencil size={14} />
                Edit
              </Button>
            </div>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Intern ID" value={intern.internId || '—'} />
              <Field label="Phone" value={intern.phone || '—'} />
              <Field label="University" value={intern.university || '—'} />
              <Field label="Start Date" value={formatDate(intern.startDate)} />
              <Field label="End Date" value={formatDate(intern.endDate)} />
              <Field label="Joined" value={formatDate(intern.createdAt)} />
            </dl>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-soft">
          <h3 className="mb-4 font-display text-base font-semibold text-ink-900">Recent Tasks</h3>
          {!taskPage ? (
            <Loader />
          ) : taskPage.content.length === 0 ? (
            <EmptyState icon={ListChecks} title="No tasks yet" />
          ) : (
            <ul className="space-y-3">
              {taskPage.content.map((task) => (
                <li
                  key={task.id}
                  onClick={() => navigate(`/admin/tasks/${task.id}`)}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-ink-100 px-3.5 py-2.5 transition hover:bg-brand-50/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-800">{task.title}</p>
                    <p className="text-xs text-ink-400">Due {formatDate(task.deadline)}</p>
                  </div>
                  <StatusBadge status={task.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-soft">
          <h3 className="mb-4 font-display text-base font-semibold text-ink-900">Recent Work Logs</h3>
          {!logPage ? (
            <Loader />
          ) : logPage.content.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No work logs yet" />
          ) : (
            <ul className="space-y-3">
              {logPage.content.map((log) => (
                <li key={log.id} className="rounded-xl border border-ink-100 px-3.5 py-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-ink-800">{formatDate(log.logDate)}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        log.reviewed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {log.reviewed ? 'Reviewed' : 'Pending'}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-ink-400">{log.completedWork}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-300">{label}</dt>
      <dd className="mt-0.5 text-sm text-ink-800">{value}</dd>
    </div>
  );
}

function EditProfileForm({ intern, onCancel, onSuccess }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: intern.fullName,
      internId: intern.internId || '',
      phone: intern.phone || '',
      university: intern.university || '',
      startDate: intern.startDate || '',
      endDate: intern.endDate || '',
    },
  });

  async function onSubmit(values) {
    try {
      const updated = await internApi.update(intern.id, values);
      toast.success('Profile updated');
      onSuccess(updated);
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-ink-900">Edit Profile</h3>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FormField
          label="Full Name"
          required
          registration={register('fullName', { required: 'Full name is required' })}
          error={errors.fullName}
        />
        <FormField label="Intern ID" registration={register('internId')} error={errors.internId} />
        <FormField label="Phone" registration={register('phone')} error={errors.phone} />
        <FormField label="University" registration={register('university')} error={errors.university} />
        <FormField label="Start Date" type="date" registration={register('startDate')} error={errors.startDate} />
        <FormField label="End Date" type="date" registration={register('endDate')} error={errors.endDate} />
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}
