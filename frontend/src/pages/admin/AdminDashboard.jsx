import { Users, FolderKanban, ListTodo, Send, CheckCircle2, AlertTriangle, ClipboardList, Activity } from 'lucide-react';
import { dashboardApi } from '../../api/dashboardApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import StatCard from '../../components/ui/StatCard';
import { formatRelativeTime } from '../../utils/formatters';

const ACTIVITY_ICONS = {
  TASK_CREATED: ListTodo,
  TASK_SUBMITTED: Send,
  TASK_REVIEWED: CheckCircle2,
  WORKLOG_SUBMITTED: ClipboardList,
};

export default function AdminDashboard() {
  const { data, loading, error, refetch } = useApi(() => dashboardApi.admin(), []);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Overview of interns, projects and tasks" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Active Interns" value={`${data.activeInterns} / ${data.totalInterns}`} color="blue" to="/admin/interns" />
        <StatCard icon={FolderKanban} label="Active Projects" value={`${data.activeProjects} / ${data.totalProjects}`} color="brand" to="/admin/projects" />
        <StatCard icon={ListTodo} label="Pending Tasks" value={data.pendingTasks} color="ink" to="/admin/tasks" />
        <StatCard icon={Send} label="Submitted Tasks" value={data.submittedTasks} color="amber" to="/admin/tasks" />
        <StatCard icon={CheckCircle2} label="Completed Tasks" value={data.completedTasks} color="emerald" to="/admin/tasks" />
        <StatCard icon={AlertTriangle} label="Overdue Tasks" value={data.overdueTasks} color="red" to="/admin/tasks" />
        <StatCard icon={ClipboardList} label="Unreviewed Work Logs" value={data.unreviewedWorkLogs} color="amber" to="/admin/worklogs" />
      </div>

      <div className="mt-6 rounded-2xl bg-white p-6 shadow-soft">
        <h3 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-ink-900">
          <Activity size={18} />
          Recent Activity
        </h3>
        {data.recentActivity.length === 0 ? (
          <EmptyState title="No recent activity" message="Activity will appear here as tasks and work logs are created." />
        ) : (
          <ul className="space-y-4">
            {data.recentActivity.map((event, idx) => {
              const Icon = ACTIVITY_ICONS[event.type] || Activity;
              return (
                <li key={idx} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-500">
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-ink-700">{event.description}</p>
                    <p className="text-xs text-ink-400">
                      {event.actorName} · {formatRelativeTime(event.timestamp)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
