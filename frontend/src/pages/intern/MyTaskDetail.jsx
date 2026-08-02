import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { taskApi } from '../../api/taskApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import StatusBadge from '../../components/ui/StatusBadge';
import PriorityBadge from '../../components/ui/PriorityBadge';
import { extractError } from '../../utils/errorHandler';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { TaskStatus } from '../../utils/constants';

const URL_PATTERN = { value: /^https?:\/\/.+/, message: 'Enter a valid URL starting with http:// or https://' };

export default function MyTaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: task, loading, error, refetch, setData } = useApi(() => taskApi.getById(id), [id]);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!task) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate('/intern/tasks')}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-400 hover:text-ink-700"
      >
        <ArrowLeft size={15} />
        Back to my tasks
      </button>

      <PageHeader
        title={task.title}
        subtitle={task.projectName || 'No project'}
        actions={
          <>
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl bg-white p-6 shadow-soft">
            <h3 className="mb-2 font-display text-base font-semibold text-ink-900">Description</h3>
            <p className="whitespace-pre-wrap text-sm text-ink-600">{task.description}</p>
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-xs text-ink-400">
                <span>Progress</span>
                <span>{task.progressPercentage}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                <div className="h-full brand-gradient" style={{ width: `${task.progressPercentage}%` }} />
              </div>
            </div>
            <p className="mt-4 text-xs text-ink-400">Deadline {formatDate(task.deadline)}</p>
          </div>

          {task.submission && (
            <div className="rounded-2xl bg-white p-6 shadow-soft">
              <h3 className="mb-3 font-display text-base font-semibold text-ink-900">Your Submission</h3>
              <div className="space-y-2 text-sm">
                {task.submission.repositoryLink && (
                  <a href={task.submission.repositoryLink} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-brand-600 hover:underline">
                    <ExternalLink size={14} />
                    Repository link
                  </a>
                )}
                {task.submission.documentLink && (
                  <a href={task.submission.documentLink} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-brand-600 hover:underline">
                    <ExternalLink size={14} />
                    Document link
                  </a>
                )}
                {task.submission.notes && <p className="text-ink-600">{task.submission.notes}</p>}
                <p className="text-xs text-ink-400">Submitted {formatDateTime(task.submission.submittedAt)}</p>
              </div>
            </div>
          )}

          {task.feedbackHistory.length > 0 && (
            <div className="rounded-2xl bg-white p-6 shadow-soft">
              <h3 className="mb-3 font-display text-base font-semibold text-ink-900">Feedback History</h3>
              <ol className="space-y-4 border-l-2 border-ink-100 pl-4">
                {task.feedbackHistory.map((fb, idx) => (
                  <li key={idx} className="relative">
                    <span
                      className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ${
                        fb.action === 'APPROVED' ? 'bg-emerald-500' : 'bg-orange-500'
                      }`}
                    />
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        status={fb.action}
                        colorMap={{ APPROVED: 'bg-emerald-100 text-emerald-700', REVISION_REQUESTED: 'bg-orange-100 text-orange-700' }}
                        labelMap={{ APPROVED: 'Approved', REVISION_REQUESTED: 'Revision Requested' }}
                      />
                      <span className="text-xs text-ink-400">{formatDateTime(fb.givenAt)}</span>
                    </div>
                    <p className="mt-1 text-sm text-ink-700">{fb.comment}</p>
                    <p className="mt-0.5 text-xs text-ink-400">— {fb.givenByName}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <ActionPanel task={task} onUpdated={setData} />
        </div>
      </div>
    </div>
  );
}

function ActionPanel({ task, onUpdated }) {
  const [starting, setStarting] = useState(false);

  async function handleStart() {
    setStarting(true);
    try {
      const updated = await taskApi.updateStatus(task.id, { status: TaskStatus.IN_PROGRESS });
      toast.success('Task started');
      onUpdated(updated);
    } catch (err) {
      toast.error(extractError(err).message);
    } finally {
      setStarting(false);
    }
  }

  if (task.status === TaskStatus.TODO) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-soft">
        <h3 className="mb-2 font-display text-base font-semibold text-ink-900">Get Started</h3>
        <p className="mb-4 text-sm text-ink-500">Mark this task as in progress once you begin working on it.</p>
        <Button onClick={handleStart} loading={starting} className="w-full">
          Start Task
        </Button>
      </div>
    );
  }

  if (task.status === TaskStatus.IN_PROGRESS) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-soft">
        <h3 className="mb-3 font-display text-base font-semibold text-ink-900">Update Progress</h3>
        <ProgressUpdateForm task={task} onUpdated={onUpdated} />
        <hr className="my-5 border-ink-100" />
        <h3 className="mb-3 font-display text-base font-semibold text-ink-900">Submit Work</h3>
        <SubmitForm taskId={task.id} onSubmitted={onUpdated} submitLabel="Submit Work" />
      </div>
    );
  }

  if (task.status === TaskStatus.REVISION_REQUIRED) {
    const latest = task.feedbackHistory[task.feedbackHistory.length - 1];
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5">
          <p className="mb-1 text-sm font-semibold text-orange-800">Revision requested</p>
          {latest && (
            <>
              <p className="text-sm text-orange-700">{latest.comment}</p>
              <p className="mt-2 text-xs text-orange-500">
                — {latest.givenByName}, {formatDateTime(latest.givenAt)}
              </p>
            </>
          )}
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-soft">
          <h3 className="mb-3 font-display text-base font-semibold text-ink-900">Resubmit Work</h3>
          <SubmitForm taskId={task.id} onSubmitted={onUpdated} submitLabel="Resubmit Work" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-soft">
      <h3 className="mb-2 font-display text-base font-semibold text-ink-900">Status</h3>
      <p className="text-sm text-ink-500">
        {task.status === TaskStatus.SUBMITTED
          ? 'Your work has been submitted and is awaiting review.'
          : 'This task is complete. Great job!'}
      </p>
    </div>
  );
}

function ProgressUpdateForm({ task, onUpdated }) {
  const [progress, setProgress] = useState(task.progressPercentage);
  const [saving, setSaving] = useState(false);

  async function handleUpdate() {
    setSaving(true);
    try {
      const updated = await taskApi.updateStatus(task.id, { status: TaskStatus.IN_PROGRESS, progressPercentage: progress });
      toast.success('Progress updated');
      onUpdated(updated);
    } catch (err) {
      toast.error(extractError(err).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-ink-600">
        <span>Progress</span>
        <span className="font-semibold">{progress}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={progress}
        onChange={(e) => setProgress(Number(e.target.value))}
        className="w-full accent-brand-500"
      />
      <Button size="sm" className="mt-3" onClick={handleUpdate} loading={saving}>
        Update Progress
      </Button>
    </div>
  );
}

function SubmitForm({ taskId, onSubmitted, submitLabel }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(values) {
    if (!values.repositoryLink && !values.documentLink && !values.notes) {
      toast.error('Provide at least a repository link, document link, or notes.');
      return;
    }
    // Omit blank optional fields rather than sending "" — the backend's URL
    // pattern validator allows null but rejects an empty string.
    const payload = {
      repositoryLink: values.repositoryLink || undefined,
      documentLink: values.documentLink || undefined,
      notes: values.notes || undefined,
    };
    try {
      const updated = await taskApi.submit(taskId, payload);
      toast.success('Work submitted for review');
      onSubmitted(updated);
    } catch (err) {
      toast.error(extractError(err).message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormField
        label="Repository Link"
        placeholder="https://github.com/…"
        registration={register('repositoryLink', { pattern: URL_PATTERN })}
        error={errors.repositoryLink}
        className="mb-4"
      />
      <FormField
        label="Document Link"
        placeholder="https://…"
        registration={register('documentLink', { pattern: URL_PATTERN })}
        error={errors.documentLink}
        className="mb-4"
      />
      <FormField
        label="Notes"
        as="textarea"
        placeholder="Anything the reviewer should know…"
        registration={register('notes')}
        error={errors.notes}
        className="mb-2"
      />
      <p className="mb-4 text-xs text-ink-400">At least one of the above is required.</p>
      <Button type="submit" loading={isSubmitting} className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}
