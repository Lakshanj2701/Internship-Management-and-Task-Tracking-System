import { FolderKanban } from 'lucide-react';
import { projectApi } from '../../api/projectApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import StatusBadge from '../../components/ui/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { PROJECT_STATUS_COLORS, PROJECT_STATUS_LABELS } from '../../utils/constants';

export default function MyProjects() {
  const { data: projects, loading, error, refetch } = useApi(() => projectApi.my(), []);

  return (
    <div>
      <PageHeader title="My Projects" subtitle="Projects you're currently assigned to" />

      {loading && <Loader />}
      {!loading && error && <ErrorState message={error} onRetry={refetch} />}
      {!loading && !error && projects && projects.length === 0 && (
        <EmptyState icon={FolderKanban} title="No projects assigned yet" message="Your admin will assign you to a project soon." />
      )}
      {!loading && !error && projects && projects.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id} className="rounded-2xl bg-white p-5 shadow-soft">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-ink-900">{project.name}</h3>
                <StatusBadge status={project.status} colorMap={PROJECT_STATUS_COLORS} labelMap={PROJECT_STATUS_LABELS} />
              </div>
              <p className="mb-3 line-clamp-2 text-sm text-ink-500">{project.description}</p>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {(project.technologies || []).map((tech) => (
                  <span key={tech} className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-600">
                    {tech}
                  </span>
                ))}
              </div>
              <p className="text-xs text-ink-400">Deadline {formatDate(project.deadline)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
