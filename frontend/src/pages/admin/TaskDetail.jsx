import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeft, Pencil, Trash2, ExternalLink, CheckCircle2, RotateCcw } from 'lucide-react';
import { taskApi } from '../../api/taskApi';
import { projectApi } from '../../api/projectApi';
import { internApi } from '../../api/internApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FormField from '../../components/ui/FormField';
import StatusBadge from '../../components/ui/StatusBadge';
import PriorityBadge from '../../components/ui/PriorityBadge';
import { extractError } from '../../utils/errorHandler';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { TaskPriority, TaskStatus, PRIORITY_LABELS, ReviewAction } from '../../utils/constants';

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: task, loading, error, refetch, setData } = useApi(() => taskApi.getById(id), [id]);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!task) return null;

  async function handleDelete() {
    setDeleting(true);
    try {
      await taskApi.remove(id);
      toast.success('Task deleted');
      navigate('/admin/tasks');
    } catch (err) {
      toast.error(extractError(err).message);
      setDeleting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate('/admin/tasks')}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-400 hover:text-ink-700"
      >
        <ArrowLeft size={15} />
        Back to tasks
      </button>

      <PageHeader
        title={task.title}
        subtitle={`${task.projectName || 'No project'} · Assigned to ${task.assignedIntern?.fullName || 'Unassigned'}`}
        actions={
          <>
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            <Button size="sm" variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil size={14} />
              Edit
            </Button>
            <Button size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>
              <Trash2 size={14} />
              Delete
            </Button>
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
              <h3 className="mb-3 font-display text-base font-semibold text-ink-900">Submission</h3>
              <div className="space-y-2 text-sm">
                {task.submission.repositoryLink && (
                  <a
                    href={task.submission.repositoryLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-brand-600 hover:underline"
                  >
                    <ExternalLink size={14} />
                    Repository link
                  </a>
                )}
                {task.submission.documentLink && (
                  <a
                    href={task.submission.documentLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-brand-600 hover:underline"
                  >
                    <ExternalLink size={14} />
                    Document link
                  </a>
                )}
                {task.submission.notes && <p className="text-ink-600">{task.submission.notes}</p>}
                <p className="text-xs text-ink-400">Submitted {formatDateTime(task.submission.submittedAt)}</p>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white p-6 shadow-soft">
            <h3 className="mb-3 font-display text-base font-semibold text-ink-900">Feedback History</h3>
            {task.feedbackHistory.length === 0 ? (
              <p className="text-sm text-ink-400">No feedback yet.</p>
            ) : (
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
            )}
          </div>
        </div>

        <ReviewPanel task={task} onReviewed={setData} />
      </div>

      <EditTaskModal open={editOpen} onClose={() => setEditOpen(false)} task={task} onSuccess={(updated) => { setData(updated); setEditOpen(false); }} />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete task?"
        message="This cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  );
}

function ReviewPanel({ task, onReviewed }) {
  const [action, setAction] = useState(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canReview = task.status === TaskStatus.SUBMITTED;

  async function handleReview(reviewAction) {
    if (!comment.trim()) {
      toast.error('A comment is required to review this task.');
      return;
    }
    setSubmitting(true);
    try {
      const updated = await taskApi.review(task.id, { action: reviewAction, comment: comment.trim() });
      toast.success(reviewAction === ReviewAction.APPROVED ? 'Task approved' : 'Revision requested');
      onReviewed(updated);
      setComment('');
      setAction(null);
    } catch (err) {
      toast.error(extractError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-soft lg:sticky lg:top-20 lg:self-start">
      <h3 className="mb-3 font-display text-base font-semibold text-ink-900">Review</h3>
      {!canReview ? (
        <p className="text-sm text-ink-400">
          Review is only available once the intern has submitted this task. Current status:{' '}
          <span className="font-medium text-ink-600">{task.status.replace('_', ' ')}</span>.
        </p>
      ) : (
        <div>
          <FormField
            label="Comment"
            as="textarea"
            required
            id="reviewComment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Leave feedback for the intern…"
            className="mb-4"
          />
          <div className="flex flex-col gap-2">
            <Button
              onClick={() => handleReview(ReviewAction.APPROVED)}
              loading={submitting && action === ReviewAction.APPROVED}
              disabled={submitting}
              onMouseDown={() => setAction(ReviewAction.APPROVED)}
            >
              <CheckCircle2 size={16} />
              Approve
            </Button>
            <Button
              variant="outline"
              onClick={() => handleReview(ReviewAction.REVISION_REQUESTED)}
              loading={submitting && action === ReviewAction.REVISION_REQUESTED}
              disabled={submitting}
              onMouseDown={() => setAction(ReviewAction.REVISION_REQUESTED)}
            >
              <RotateCcw size={16} />
              Request Revision
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function EditTaskModal({ open, onClose, task, onSuccess }) {
  const { data: internPage } = useApi(() => internApi.list({ active: true, size: 100 }), []);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: task.title,
      description: task.description,
      priority: task.priority,
      deadline: task.deadline,
      assignedInternId: task.assignedIntern?.id || '',
    },
  });

  async function onSubmit(values) {
    try {
      const updated = await taskApi.update(task.id, values);
      toast.success('Task updated');
      reset();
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

  const internOptions = (internPage?.content || []).map((i) => ({ value: i.id, label: i.fullName }));

  return (
    <Modal open={open} onClose={onClose} title="Edit Task">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Title" required registration={register('title', { required: 'Title is required' })} error={errors.title} className="mb-4" />
        <FormField
          label="Description"
          as="textarea"
          required
          registration={register('description', { required: 'Description is required' })}
          error={errors.description}
          className="mb-4"
        />
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Priority"
            as="select"
            options={Object.values(TaskPriority).map((p) => ({ value: p, label: PRIORITY_LABELS[p] }))}
            registration={register('priority')}
            error={errors.priority}
          />
          <FormField label="Deadline" type="date" required registration={register('deadline', { required: 'Deadline is required' })} error={errors.deadline} />
        </div>
        <FormField
          label="Assigned Intern"
          as="select"
          required
          options={internOptions}
          registration={register('assignedInternId', { required: 'Intern is required' })}
          error={errors.assignedInternId}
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
