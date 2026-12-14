import { useState } from 'react';
import { validateServiceForm } from '../../utils/validateServiceForm';

export default function ServiceFormPage({
  mode = 'create',
  serviceId,
  services = [],
  onSave,
}) {
  const isEditing = mode === 'edit';
  const service = isEditing
    ? services.find((item) => String(item.id) === serviceId)
    : null;
  const [values, setValues] = useState(() => ({
    name: service?.name ?? '',
    description: service?.description ?? '',
    pricingUnit: service?.pricingUnit ?? '',
    price: service?.price == null ? '' : String(service.price),
    isAvailable: service?.isAvailable ?? true,
  }));
  const [errors, setErrors] = useState({});
  const title = isEditing ? 'Edit Service' : 'Create Service';

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateServiceForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    onSave({
      ...(service ?? {}),
      ...values,
      price: Number(values.price),
    });
  };

  if (isEditing && !service) {
    return (
      <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
        <a
          href="/admin/services"
          className="mb-5 inline-block text-sm font-medium text-brand hover:underline"
        >
          Back to Services
        </a>
        <section className="mt-5 rounded-xl border border-border bg-surface px-5 py-16 text-center shadow-sm">
          <h1 className="text-xl font-semibold">Service not found</h1>
          <p className="mt-2 text-sm text-muted">
            No service exists for ID "{serviceId || 'unknown'}".
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">{title}</h1>
      </header>

      <section
        aria-label={`${title} form`}
        className="max-w-2xl rounded-xl border border-border bg-surface p-5 shadow-sm"
      >
        <p className="mb-5 text-sm text-muted">
          Changes are temporary and will be cleared when you refresh. Nothing is saved to a database.
        </p>
        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="service-name" className="mb-1 block text-sm font-medium text-heading">
              Service Name
            </label>
            <input
              id="service-name"
              type="text"
              required
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'service-name-error' : undefined}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
            />
            {errors.name && (
              <p id="service-name-error" role="alert" className="mt-1 text-sm text-red-700">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="service-description" className="mb-1 block text-sm font-medium text-heading">
              Description
            </label>
            <textarea
              id="service-description"
              required
              rows={3}
              value={values.description}
              onChange={(event) => updateField('description', event.target.value)}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'service-description-error' : undefined
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-heading outline-none focus:border-brand"
            />
            {errors.description && (
              <p id="service-description-error" role="alert" className="mt-1 text-sm text-red-700">
                {errors.description}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="service-pricing-unit" className="mb-1 block text-sm font-medium text-heading">
              Pricing Unit
            </label>
            <input
              id="service-pricing-unit"
              type="text"
              required
              placeholder="e.g. Per kilogram or Per piece"
              value={values.pricingUnit}
              onChange={(event) => updateField('pricingUnit', event.target.value)}
              aria-invalid={Boolean(errors.pricingUnit)}
              aria-describedby={
                errors.pricingUnit ? 'service-pricing-unit-error' : undefined
              }
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
            />
            {errors.pricingUnit && (
              <p id="service-pricing-unit-error" role="alert" className="mt-1 text-sm text-red-700">
                {errors.pricingUnit}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="service-price" className="mb-1 block text-sm font-medium text-heading">
              Price
            </label>
            <input
              id="service-price"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={values.price}
              onChange={(event) => updateField('price', event.target.value)}
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? 'service-price-error' : undefined}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
            />
            {errors.price && (
              <p id="service-price-error" role="alert" className="mt-1 text-sm text-red-700">
                {errors.price}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="service-availability" className="mb-1 block text-sm font-medium text-heading">
              Availability Status
            </label>
            <select
              id="service-availability"
              value={values.isAvailable ? 'available' : 'unavailable'}
              onChange={(event) => updateField(
                'isAvailable',
                event.target.value === 'available',
              )}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
            >
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>

          <div className="flex items-center gap-3 border-t border-border pt-5">
            <button
              type="submit"
              className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
            >
              {isEditing ? 'Save Changes' : 'Save Service'}
            </button>
            <a
              href="/admin/services"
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
