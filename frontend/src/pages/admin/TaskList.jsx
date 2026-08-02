import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, ListChecks } from 'lucide-react';
import { taskApi } from '../../api/taskApi';
import { projectApi } from '../../api/projectApi';
import { internApi } from '../../api/internApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import SearchFilterBar from '../../components/ui/SearchFilterBar';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import StatusBadge from '../../components/ui/StatusBadge';
import PriorityBadge from '../../components/ui/PriorityBadge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import { extractError } from '../../utils/errorHandler';
import { formatDate, isOverdue } from '../../utils/formatters';
import { TaskStatus, TaskPriority, TASK_STATUS_LABELS, PRIORITY_LABELS } from '../../utils/constants';

const STATUS_OPTIONS = [{ value: '', label: 'All statuses' }, ...Object.values(TaskStatus).map((s) => ({ value: s, label: TASK_STATUS_LABELS[s] }))];
const PRIORITY_OPTIONS = [{ value: '', label: 'All priorities' }, ...Object.values(TaskPriority).map((p) => ({ value: p, label: PRIORITY_LABELS[p] }))];

const selectClasses =
  'rounded-full border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100';

export default function TaskList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [overdue, setOverdue] = useState(false);
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, loading, error, refetch } = useApi(
    () =>
      taskApi.list({
        search: search || undefined,
        status: status || undefined,
        priority: priority || undefined,
        overdue: overdue || undefined,
        page,
        size: 10,
        sortBy: 'deadline',
        sortDir: 'asc',
      }),
    [search, status, priority, overdue, page]
  );

  const columns = [
    { key: 'title', header: 'Title', wrap: true },
    { key: 'projectName', header: 'Project', render: (row) => row.projectName || '—' },
    { key: 'assignee', header: 'Assignee', render: (row) => row.assignedIntern?.fullName || '—' },
    { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (row) => (
        <span className={isOverdue(row.deadline, row.status) ? 'font-semibold text-red-600' : ''}>
          {formatDate(row.deadline)}
        </span>
      ),
    },
    {
      key: 'progress',
      header: 'Progress',
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-ink-100">
            <div className="h-full brand-gradient" style={{ width: `${row.progressPercentage}%` }} />
          </div>
          <span className="text-xs text-ink-400">{row.progressPercentage}%</span>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle="Track and assign work across projects"
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus size={16} />
            Create Task
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(0);
        }}
        searchPlaceholder="Search tasks…"
        filters={
          <>
            <select className={selectClasses} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select className={selectClasses} value={priority} onChange={(e) => { setPriority(e.target.value); setPage(0); }}>
              {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <label className="flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-600">
              <input
                type="checkbox"
                checked={overdue}
                onChange={(e) => { setOverdue(e.target.checked); setPage(0); }}
                className="h-4 w-4 rounded border-ink-300 text-brand-500 focus:ring-brand-300"
              />
              Overdue only
            </label>
          </>
        }
      />

      {loading && <Loader />}
      {!loading && error && <ErrorState message={error} onRetry={refetch} />}
      {!loading && !error && data && data.content.length === 0 && (
        <EmptyState icon={ListChecks} title="No tasks found" message="Try adjusting your filters, or create a new task." />
      )}
      {!loading && !error && data && data.content.length > 0 && (
        <>
          <DataTable
            columns={columns}
            data={data.content}
            onRowClick={(row) => navigate(`/admin/tasks/${row.id}`)}
            rowClassName={(row) => (isOverdue(row.deadline, row.status) ? 'border-l-4 border-l-red-400' : '')}
          />
          <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={setPage} />
        </>
      )}

      <CreateTaskModal open={createOpen} onClose={() => setCreateOpen(false)} onSuccess={() => { setCreateOpen(false); refetch(); }} />
    </div>
  );
}

function CreateTaskModal({ open, onClose, onSuccess }) {
  const { data: projectPage } = useApi(() => projectApi.list({ size: 100 }), []);
  const { data: internPage } = useApi(() => internApi.list({ active: true, size: 100 }), []);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { priority: 'MEDIUM' } });

  async function onSubmit(values) {
    try {
      await taskApi.create(values);
      toast.success('Task created');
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

  function handleClose() {
    reset();
    onClose();
  }

  const projectOptions = [{ value: '', label: 'Select a project' }, ...(projectPage?.content || []).map((p) => ({ value: p.id, label: p.name }))];
  const internOptions = [{ value: '', label: 'Select an intern' }, ...(internPage?.content || []).map((i) => ({ value: i.id, label: i.fullName }))];

  return (
    <Modal open={open} onClose={handleClose} title="Create Task">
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
            label="Project"
            as="select"
            required
            options={projectOptions}
            registration={register('projectId', { required: 'Project is required' })}
            error={errors.projectId}
          />
          <FormField
            label="Assign to"
            as="select"
            required
            options={internOptions}
            registration={register('assignedInternId', { required: 'Intern is required' })}
            error={errors.assignedInternId}
          />
        </div>
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Priority"
            as="select"
            options={Object.values(TaskPriority).map((p) => ({ value: p, label: PRIORITY_LABELS[p] }))}
            registration={register('priority')}
            error={errors.priority}
          />
          <FormField
            label="Deadline"
            type="date"
            required
            registration={register('deadline', { required: 'Deadline is required' })}
            error={errors.deadline}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" loading={isSubmitting}>Create Task</Button>
        </div>
      </form>
    </Modal>
  );
}
