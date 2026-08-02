import { ListTodo, Send, CheckCircle2, AlertTriangle, FolderKanban, Clock, ClipboardList, MessageSquare } from 'lucide-react';
import { dashboardApi } from '../../api/dashboardApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import { formatRelativeTime } from '../../utils/formatters';

export default function InternDashboard() {
  const { data, loading, error, refetch } = useApi(() => dashboardApi.intern(), []);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  return (
    <div>
      <PageHeader title="My Dashboard" subtitle="Your tasks, projects and work logs at a glance" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={ListTodo} label="Active Tasks" value={data.myActiveTasks} color="blue" to="/intern/tasks" />
        <StatCard icon={Send} label="Submitted" value={data.mySubmittedTasks} color="amber" to="/intern/tasks" />
        <StatCard icon={CheckCircle2} label="Completed" value={data.myCompletedTasks} color="emerald" to="/intern/tasks" />
        <StatCard icon={AlertTriangle} label="Overdue" value={data.myOverdueTasks} color="red" to="/intern/tasks" />
        <StatCard icon={FolderKanban} label="My Projects" value={data.myProjects} color="brand" to="/intern/projects" />
        <StatCard icon={ClipboardList} label="Logs This Week" value={data.logsThisWeek} color="ink" to="/intern/worklogs" />
        <StatCard icon={Clock} label="Hours This Week" value={data.hoursThisWeek} color="blue" to="/intern/worklogs" />
      </div>

      <div className="mt-6 rounded-2xl bg-white p-6 shadow-soft">
        <h3 className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-ink-900">
          <MessageSquare size={18} />
          Recent Feedback
        </h3>
        {data.recentFeedback.length === 0 ? (
          <EmptyState title="No feedback yet" message="Feedback from your admin will appear here once a task is reviewed." />
        ) : (
          <ul className="space-y-4">
            {data.recentFeedback.map((fb, idx) => (
              <li key={idx} className="rounded-xl border border-ink-100 p-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink-800">{fb.taskTitle}</p>
                  <StatusBadge
                    status={fb.action}
                    colorMap={{ APPROVED: 'bg-emerald-100 text-emerald-700', REVISION_REQUESTED: 'bg-orange-100 text-orange-700' }}
                    labelMap={{ APPROVED: 'Approved', REVISION_REQUESTED: 'Revision Requested' }}
                  />
                </div>
                <p className="text-sm text-ink-600">{fb.comment}</p>
                <p className="mt-1.5 text-xs text-ink-400">
                  {fb.givenByName} · {formatRelativeTime(fb.givenAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
