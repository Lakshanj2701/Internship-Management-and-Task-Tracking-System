import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { UserPlus, Users } from 'lucide-react';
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
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FormField from '../../components/ui/FormField';
import { extractError } from '../../utils/errorHandler';

const ACTIVE_STATUS_COLORS = { ACTIVE: 'bg-emerald-100 text-emerald-700', INACTIVE: 'bg-ink-100 text-ink-500' };
const ACTIVE_STATUS_LABELS = { ACTIVE: 'Active', INACTIVE: 'Inactive' };

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function InternList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const { data, loading, error, refetch } = useApi(
    () =>
      internApi.list({
        search: search || undefined,
        active: statusFilter === 'all' ? undefined : statusFilter === 'active',
        page,
        size: 10,
        sortBy: 'createdAt',
        sortDir: 'desc',
      }),
    [search, statusFilter, page]
  );

  function handleSearchChange(value) {
    setSearch(value);
    setPage(0);
  }

  function handleFilterChange(value) {
    setStatusFilter(value);
    setPage(0);
  }

  async function handleConfirmStatus() {
    if (!statusTarget) return;
    setStatusLoading(true);
    try {
      await internApi.updateStatus(statusTarget.id, !statusTarget.active);
      toast.success(`${statusTarget.fullName} ${statusTarget.active ? 'deactivated' : 'activated'}`);
      setStatusTarget(null);
      refetch();
    } catch (err) {
      toast.error(extractError(err).message);
    } finally {
      setStatusLoading(false);
    }
  }

  const columns = [
    { key: 'fullName', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'internId', header: 'Intern ID', render: (row) => row.internId || '—' },
    { key: 'university', header: 'University', render: (row) => row.university || '—' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          status={row.active ? 'ACTIVE' : 'INACTIVE'}
          colorMap={ACTIVE_STATUS_COLORS}
          labelMap={ACTIVE_STATUS_LABELS}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button
          size="sm"
          variant={row.active ? 'outline' : 'dark'}
          onClick={(e) => {
            e.stopPropagation();
            setStatusTarget(row);
          }}
        >
          {row.active ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Interns"
        subtitle="Manage intern accounts and profiles"
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <UserPlus size={16} />
            Add Intern
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by name, email or intern ID…"
        filters={FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => handleFilterChange(f.value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              statusFilter === f.value
                ? 'bg-ink-900 text-white'
                : 'border border-ink-200 text-ink-500 hover:bg-ink-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      />

      {loading && <Loader />}
      {!loading && error && <ErrorState message={error} onRetry={refetch} />}
      {!loading && !error && data && data.content.length === 0 && (
        <EmptyState
          icon={Users}
          title="No interns found"
          message="Try adjusting your search or filters, or add a new intern."
        />
      )}
      {!loading && !error && data && data.content.length > 0 && (
        <>
          <DataTable columns={columns} data={data.content} onRowClick={(row) => navigate(`/admin/interns/${row.id}`)} />
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            onPageChange={setPage}
          />
        </>
      )}

      <CreateInternModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={() => {
          setCreateOpen(false);
          refetch();
        }}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleConfirmStatus}
        loading={statusLoading}
        title={statusTarget?.active ? 'Deactivate intern?' : 'Activate intern?'}
        message={
          statusTarget?.active
            ? `${statusTarget?.fullName} will no longer be able to log in.`
            : `${statusTarget?.fullName} will regain access to their account.`
        }
        confirmLabel={statusTarget?.active ? 'Deactivate' : 'Activate'}
        variant={statusTarget?.active ? 'danger' : 'primary'}
      />
    </div>
  );
}

function CreateInternModal({ open, onClose, onSuccess }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(values) {
    try {
      await internApi.create(values);
      toast.success('Intern account created');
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
    <Modal open={open} onClose={handleClose} title="Add Intern">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField
          label="Full Name"
          required
          registration={register('fullName', { required: 'Full name is required' })}
          error={errors.fullName}
          className="mb-4"
        />
        <FormField
          label="Email"
          type="email"
          required
          registration={register('email', {
            required: 'Email is required',
            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
          })}
          error={errors.email}
          className="mb-4"
        />
        <FormField
          label="Password"
          type="password"
          required
          registration={register('password', {
            required: 'Password is required',
            minLength: { value: 6, message: 'At least 6 characters' },
          })}
          error={errors.password}
          className="mb-4"
        />
        <FormField
          label="Intern ID"
          registration={register('internId')}
          error={errors.internId}
          className="mb-4"
        />
        <div className="mb-4 grid grid-cols-2 gap-4">
          <FormField label="Phone" registration={register('phone')} error={errors.phone} />
          <FormField label="University" registration={register('university')} error={errors.university} />
        </div>
        <div className="mb-6 grid grid-cols-2 gap-4">
          <FormField label="Start Date" type="date" registration={register('startDate')} error={errors.startDate} />
          <FormField label="End Date" type="date" registration={register('endDate')} error={errors.endDate} />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Create Intern
          </Button>
        </div>
      </form>
    </Modal>
  );
}
