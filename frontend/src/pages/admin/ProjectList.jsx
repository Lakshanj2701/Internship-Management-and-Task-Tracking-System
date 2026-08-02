import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FolderPlus, FolderKanban } from 'lucide-react';
import { projectApi } from '../../api/projectApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import SearchFilterBar from '../../components/ui/SearchFilterBar';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import FormField from '../../components/ui/FormField';
import { extractError } from '../../utils/errorHandler';
import { formatDate } from '../../utils/formatters';
import { PROJECT_STATUS_COLORS, PROJECT_STATUS_LABELS, ProjectStatus } from '../../utils/constants';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...Object.values(ProjectStatus).map((s) => ({ value: s, label: PROJECT_STATUS_LABELS[s] })),
];

export default function ProjectList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, loading, error, refetch } = useApi(
    () => projectApi.list({ search: search || undefined, status: status || undefined, page, size: 10 }),
    [search, status, page]
  );

  const columns = [
    { key: 'name', header: 'Name' },
    {
      key: 'technologies',
      header: 'Technologies',
      wrap: true,
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {(row.technologies || []).length === 0 && <span className="text-ink-300">—</span>}
          {(row.technologies || []).map((tech) => (
            <span key={tech} className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-600">
              {tech}
            </span>
          ))}
        </div>
      ),
    },
    { key: 'deadline', header: 'Deadline', render: (row) => formatDate(row.deadline) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} colorMap={PROJECT_STATUS_COLORS} labelMap={PROJECT_STATUS_LABELS} />,
    },
    {
      key: 'interns',
      header: 'Interns',
      render: (row) => `${(row.assignedInterns || []).length}`,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="Manage projects and intern assignments"
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <FolderPlus size={16} />
            New Project
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(0);
        }}
        searchPlaceholder="Search projects…"
        filters={
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
            className="rounded-full border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        }
      />

      {loading && <Loader />}
      {!loading && error && <ErrorState message={error} onRetry={refetch} />}
      {!loading && !error && data && data.content.length === 0 && (
        <EmptyState icon={FolderKanban} title="No projects found" message="Create your first project to get started." />
      )}
      {!loading && !error && data && data.content.length > 0 && (
        <>
          <DataTable columns={columns} data={data.content} onRowClick={(row) => navigate(`/admin/projects/${row.id}`)} />
          <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={setPage} />
        </>
      )}

      <ProjectFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        mode="create"
        onSuccess={() => {
          setCreateOpen(false);
          refetch();
        }}
      />
    </div>
  );
}

export function ProjectFormModal({ open, onClose, mode, project, onSuccess }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues:
      mode === 'edit' && project
        ? {
            name: project.name,
            description: project.description,
            technologies: (project.technologies || []).join(', '),
            deadline: project.deadline,
            status: project.status,
          }
        : { name: '', description: '', technologies: '', deadline: '' },
  });

  async function onSubmit(values) {
    const payload = {
      name: values.name,
      description: values.description,
      technologies: values.technologies
        ? values.technologies.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
      deadline: values.deadline,
      ...(mode === 'edit' ? { status: values.status } : {}),
    };

    try {
      if (mode === 'create') {
        await projectApi.create(payload);
        toast.success('Project created');
      } else {
        const updated = await projectApi.update(project.id, payload);
        toast.success('Project updated');
        onSuccess(updated);
        return;
      }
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

  return (
    <Modal open={open} onClose={handleClose} title={mode === 'create' ? 'New Project' : 'Edit Project'}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField
          label="Name"
          required
          registration={register('name', { required: 'Name is required' })}
          error={errors.name}
          className="mb-4"
        />
        <FormField
          label="Description"
          as="textarea"
          required
          registration={register('description', { required: 'Description is required' })}
          error={errors.description}
          className="mb-4"
        />
        <FormField
          label="Technologies"
          placeholder="Spring Boot, React, MongoDB"
          registration={register('technologies')}
          error={errors.technologies}
          className="mb-4"
        />
        <FormField
          label="Deadline"
          type="date"
          required
          registration={register('deadline', { required: 'Deadline is required' })}
          error={errors.deadline}
          className="mb-4"
        />
        {mode === 'edit' && (
          <FormField
            label="Status"
            as="select"
            options={Object.values(ProjectStatus).map((s) => ({ value: s, label: PROJECT_STATUS_LABELS[s] }))}
            registration={register('status')}
            error={errors.status}
            className="mb-4"
          />
        )}
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {mode === 'create' ? 'Create Project' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
