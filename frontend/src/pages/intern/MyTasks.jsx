import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListChecks } from 'lucide-react';
import { taskApi } from '../../api/taskApi';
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
import { formatDate, isOverdue } from '../../utils/formatters';
import { TaskStatus, TASK_STATUS_LABELS } from '../../utils/constants';

const STATUS_OPTIONS = [{ value: '', label: 'All statuses' }, ...Object.values(TaskStatus).map((s) => ({ value: s, label: TASK_STATUS_LABELS[s] }))];
const selectClasses =
  'rounded-full border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100';

export default function MyTasks() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [overdue, setOverdue] = useState(false);
  const [page, setPage] = useState(0);

  const { data, loading, error, refetch } = useApi(
    () =>
      taskApi.my({
        search: search || undefined,
        status: status || undefined,
        overdue: overdue || undefined,
        page,
        size: 10,
        sortBy: 'deadline',
        sortDir: 'asc',
      }),
    [search, status, overdue, page]
  );

  const columns = [
    { key: 'title', header: 'Title', wrap: true },
    { key: 'projectName', header: 'Project', render: (row) => row.projectName || '—' },
    { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (row) => (
        <span className={isOverdue(row.deadline, row.status) ? 'font-semibold text-red-600' : ''}>{formatDate(row.deadline)}</span>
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
      <PageHeader title="My Tasks" subtitle="Everything assigned to you" />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => { setSearch(v); setPage(0); }}
        searchPlaceholder="Search my tasks…"
        filters={
          <>
            <select className={selectClasses} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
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
        <EmptyState icon={ListChecks} title="No tasks found" message="You have no tasks matching these filters." />
      )}
      {!loading && !error && data && data.content.length > 0 && (
        <>
          <DataTable
            columns={columns}
            data={data.content}
            onRowClick={(row) => navigate(`/intern/tasks/${row.id}`)}
            rowClassName={(row) => (isOverdue(row.deadline, row.status) ? 'border-l-4 border-l-red-400' : '')}
          />
          <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
