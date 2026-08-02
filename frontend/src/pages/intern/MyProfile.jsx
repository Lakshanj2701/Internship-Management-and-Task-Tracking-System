import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { internApi } from '../../api/internApi';
import { useApi } from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import FormField from '../../components/ui/FormField';
import { extractError } from '../../utils/errorHandler';
import { formatDate } from '../../utils/formatters';

export default function MyProfile() {
  const [editing, setEditing] = useState(false);
  const { data: profile, loading, error, refetch, setData } = useApi(() => internApi.me(), []);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!profile) return null;

  return (
    <div>
      <PageHeader title="My Profile" subtitle="View and update your contact details" />

      <div className="max-w-2xl rounded-2xl bg-white p-6 shadow-soft">
        {editing ? (
          <EditForm
            profile={profile}
            onCancel={() => setEditing(false)}
            onSuccess={(updated) => {
              setData(updated);
              setEditing(false);
            }}
          />
        ) : (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-ink-900">Profile</h3>
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
                <Pencil size={14} />
                Edit
              </Button>
            </div>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Full Name" value={profile.fullName} />
              <Field label="Email" value={profile.email} />
              <Field label="Intern ID" value={profile.internId || '—'} />
              <Field label="University" value={profile.university || '—'} />
              <Field label="Phone" value={profile.phone || '—'} />
              <Field label="Start Date" value={formatDate(profile.startDate)} />
              <Field label="End Date" value={formatDate(profile.endDate)} />
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-300">{label}</dt>
      <dd className="mt-0.5 text-sm text-ink-800">{value}</dd>
    </div>
  );
}

function EditForm({ profile, onCancel, onSuccess }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { phone: profile.phone || '', university: profile.university || '' },
  });

  async function onSubmit(values) {
    try {
      const updated = await internApi.updateMe(values);
      toast.success('Profile updated');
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <h3 className="mb-4 font-display text-base font-semibold text-ink-900">Edit Profile</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Phone" registration={register('phone')} error={errors.phone} />
        <FormField label="University" registration={register('university')} error={errors.university} />
      </div>
      <p className="mt-3 text-xs text-ink-300">Only phone and university can be updated. Contact an admin for other changes.</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}
