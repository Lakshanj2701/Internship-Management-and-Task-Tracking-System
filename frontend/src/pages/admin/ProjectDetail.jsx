import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Pencil, Trash2, ListChecks } from 'lucide-react';
import { projectApi } from '../../api/projectApi';
import { internApi } from '../../api/internApi';
import { taskApi } from '../../api/taskApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import StatusBadge from '../../components/ui/StatusBadge';
import { extractError } from '../../utils/errorHandler';
import { formatDate } from '../../utils/formatters';
import { PROJECT_STATUS_COLORS, PROJECT_STATUS_LABELS } from '../../utils/constants';
import { ProjectFormModal } from './ProjectList';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: project, loading, error, refetch, setData } = useApi(() => projectApi.getById(id), [id]);
  const { data: taskPage } = useApi(() => taskApi.list({ projectId: id, page: 0, size: 10 }), [id]);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!project) return null;

  async function handleDelete() {
    setDeleting(true);
    try {
      await projectApi.remove(id);
      toast.success('Project deleted');
      navigate('/admin/projects');
    } catch (err) {
      toast.error(extractError(err).message);
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate('/admin/projects')}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-400 hover:text-ink-700"
      >
        <ArrowLeft size={15} />
        Back to projects
      </button>

      <PageHeader
        title={project.name}
        subtitle={`Deadline ${formatDate(project.deadline)}`}
        actions={
          <>
            <StatusBadge status={project.status} colorMap={PROJECT_STATUS_COLORS} labelMap={PROJECT_STATUS_LABELS} />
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

      <div className="rounded-2xl bg-white p-6 shadow-soft">
        <h3 className="mb-2 font-display text-base font-semibold text-ink-900">Description</h3>
        <p className="whitespace-pre-wrap text-sm text-ink-600">{project.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(project.technologies || []).map((tech) => (
            <span key={tech} className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-600">
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <InternAssignmentCard project={project} onUpdated={setData} />

        <div className="rounded-2xl bg-white p-6 shadow-soft">
          <h3 className="mb-4 font-display text-base font-semibold text-ink-900">Tasks</h3>
          {!taskPage ? (
            <Loader />
          ) : taskPage.content.length === 0 ? (
            <EmptyState icon={ListChecks} title="No tasks yet" message="Create a task and assign it to this project." />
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
                    <p className="text-xs text-ink-400">{task.assignedIntern?.fullName || 'Unassigned'}</p>
                  </div>
                  <StatusBadge status={task.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ProjectFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        mode="edit"
        project={project}
        onSuccess={(updated) => {
          setData(updated);
          setEditOpen(false);
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete project?"
        message="This cannot be undone. Projects with existing tasks cannot be deleted."
        confirmLabel="Delete"
      />
    </div>
  );
}

function InternAssignmentCard({ project, onUpdated }) {
  const [selected, setSelected] = useState(project.assignedInterns.map((i) => i.id));
  const [saving, setSaving] = useState(false);
  const { data: internPage, loading } = useApi(() => internApi.list({ active: true, size: 100 }), []);

  useEffect(() => {
    setSelected(project.assignedInterns.map((i) => i.id));
  }, [project]);

  function toggle(internId) {
    setSelected((prev) => (prev.includes(internId) ? prev.filter((id) => id !== internId) : [...prev, internId]));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await projectApi.updateInterns(project.id, selected);
      toast.success('Assigned interns updated');
      onUpdated(updated);
    } catch (err) {
      toast.error(extractError(err).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-soft">
      <h3 className="mb-4 font-display text-base font-semibold text-ink-900">Assigned Interns</h3>
      {loading && <Loader />}
      {!loading && internPage && internPage.content.length === 0 && (
        <EmptyState title="No active interns available" />
      )}
      {!loading && internPage && internPage.content.length > 0 && (
        <>
          <div className="scrollbar-thin max-h-64 space-y-1 overflow-y-auto">
            {internPage.content.map((intern) => (
              <label
                key={intern.id}
                className="flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-sm hover:bg-ink-50"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(intern.id)}
                  onChange={() => toggle(intern.id)}
                  className="h-4 w-4 rounded border-ink-300 text-brand-500 focus:ring-brand-300"
                />
                <span className="text-ink-700">{intern.fullName}</span>
                <span className="text-ink-300">·</span>
                <span className="text-ink-400">{intern.email}</span>
              </label>
            ))}
          </div>
          <Button size="sm" className="mt-4" onClick={handleSave} loading={saving}>
            Save Assignment
          </Button>
        </>
      )}
    </div>
  );
}
