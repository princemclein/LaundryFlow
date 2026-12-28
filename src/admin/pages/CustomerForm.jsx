import { useState } from 'react';
import { validateCustomerForm } from '../../utils/validateCustomerForm';
import { api } from '../../utils/api';
import { useCustomers } from '../../utils/useCustomers';

export default function CustomerFormPage({
  customerId,
  mode = 'create',
}) {
  const isEditing = mode === 'edit';
  const { data: customer, error } = useCustomers({ id: isEditing ? customerId : null });
  const [draft, setValues] = useState(null);
  const values = draft ?? {
    name: customer?.name ?? '',
    phoneNumber: customer?.phoneNumber ?? '',
  };
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const cancelHref = isEditing && customer
    ? `/admin/customers/${encodeURIComponent(customer.id)}`
    : '/admin/customers';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const validationErrors = validateCustomerForm(values);
    setErrors(validationErrors);
    setStatusMessage('');

    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      const saved = await api(isEditing ? `customers/${customerId}` : 'customers', {
        method: isEditing ? 'PUT' : 'POST', body: values,
      });
      if (!form.isConnected) return;
      window.history.pushState({}, '', `/admin/customers/${saved.id}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else setStatusMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (isEditing && !customer) {
    return (
      <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
        <a
          href="/admin/customers"
          className="mb-5 inline-block text-sm font-medium text-brand hover:underline"
        >
          Back to Customers
        </a>
        <section className="mt-5 rounded-xl border border-border bg-surface px-5 py-16 text-center shadow-sm">
          <h1 className="text-xl font-semibold">Edit Customer</h1>
          <p role={error ? 'alert' : 'status'} className="mt-2 text-sm text-muted">
            {error || 'Loading customer…'}
          </p>
        </section>
      </main>
    );
  }

  const title = isEditing ? 'Edit Customer' : 'Create Customer';

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">{title}</h1>
      </header>

      <section
        aria-label={`${title} form`}
        className="max-w-2xl rounded-xl border border-border bg-surface p-5 shadow-sm"
      >
        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="customer-name"
              className="mb-1 block text-sm font-medium text-heading"
            >
              Customer Name
            </label>
            <input
              id="customer-name"
              maxLength={150}
              name="name"
              type="text"
              required
              value={values.name}
              onChange={(event) => {
                setValues({ ...values, name: event.target.value });
                setErrors((current) => ({ ...current, name: '' }));
                setStatusMessage('');
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'customer-name-error' : undefined}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
            />
            {errors.name && (
              <p id="customer-name-error" role="alert" className="mt-1 text-sm text-red-700">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="customer-phone"
              className="mb-1 block text-sm font-medium text-heading"
            >
              Phone Number
            </label>
            <input
              id="customer-phone"
              name="phoneNumber"
              type="tel"
              autoComplete="tel"
              required
              value={values.phoneNumber}
              onChange={(event) => {
                setValues({ ...values, phoneNumber: event.target.value });
                setErrors((current) => ({ ...current, phoneNumber: '' }));
                setStatusMessage('');
              }}
              aria-invalid={Boolean(errors.phoneNumber)}
              aria-describedby={
                errors.phoneNumber ? 'customer-phone-error' : undefined
              }
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
            />
            {errors.phoneNumber && (
              <p id="customer-phone-error" role="alert" className="mt-1 text-sm text-red-700">
                {errors.phoneNumber}
              </p>
            )}
          </div>

          {statusMessage && (
            <p role="alert" className="text-sm text-red-700">
              {statusMessage}
            </p>
          )}

          <div className="flex items-center gap-3 border-t border-border pt-5">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
            >
              {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Save Customer'}
            </button>
            <a
              href={cancelHref}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-heading transition-colors hover:bg-background"
            >
              Cancel
            </a>
          </div>
        </form>
      </section>
    </main>
  );
}
