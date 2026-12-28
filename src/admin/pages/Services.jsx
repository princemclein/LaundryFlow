import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import Pagination from '../../common/components/Pagination';
import { api } from '../../utils/api';
import { useServices } from '../../utils/useServices';

const formatPrice = (price) => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
}).format(price);

export default function ServicesPage() {
  const { services, setServices, loading, loadError } = useServices();
  const [savingId, setSavingId] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const query = searchQuery.trim().toLowerCase();
  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(query)
    || service.description.toLowerCase().includes(query),
  );
  const pageCount = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstServiceIndex = (currentPage - 1) * pageSize;
  const visibleServices = filteredServices.slice(
    firstServiceIndex,
    firstServiceIndex + pageSize,
  );

  const toggleAvailability = async (service) => {
    setSavingId(service.id);
    setSaveError('');
    try {
      const saved = await api(`services/${service.id}/availability`, {
        method: 'PATCH', body: { isAvailable: !service.isAvailable },
      });
      setServices((current) => current.map((item) => item.id === saved.id ? saved : item));
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-semibold">Services &amp; Pricing</h1>
          <p className="mt-1 text-sm text-muted">
            Manage service descriptions, pricing, and availability.
          </p>
        </div>
        <a
          href="/admin/services/new"
          className="min-h-11 shrink-0 rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
        >
          Create Service
        </a>
      </header>

      {saveError && <p role="alert" className="mb-4 text-sm text-red-700">{saveError}</p>}

      <section
        aria-label="Services content"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border p-4">
          <label htmlFor="service-search" className="sr-only">
            Search services
          </label>
          <div className="relative w-full sm:max-w-md">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 w-4 -translate-y-1/2 text-muted"
            />
            <input
              id="service-search"
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search services"
              className="h-11 min-w-0 sm:h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-base sm:text-sm text-heading outline-none placeholder:text-muted focus:border-brand"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPage(1);
                }}
                aria-label="Clear service search"
                className="absolute right-0 top-1/2 flex size-11 sm:size-10 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-heading"
              >
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" className="w-3" />
              </button>
            )}
          </div>
        </div>
        <div className="@container">
          <table className="w-full wrap-anywhere @max-[57.5rem]:record-cards text-left text-sm">
            <thead className="bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Service Name</th>
                <th scope="col" className="px-5 py-3 font-medium">Description</th>
                <th scope="col" className="px-5 py-3 font-medium">Pricing Unit</th>
                <th scope="col" className="px-5 py-3 font-medium">Price</th>
                <th scope="col" className="px-5 py-3 font-medium">Availability Status</th>
                <th scope="col" className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted">
                    {loadError ? <span role="alert">{loadError}</span>
                      : loading ? 'Loading services…' : 'No services are available yet.'}
                  </td>
                </tr>
              ) : filteredServices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted">
                    No services match your search.
                  </td>
                </tr>
              ) : (
                visibleServices.map((service) => (
                  <tr key={service.id} className="border-t border-border">
                    <td className="px-5 py-4 font-medium text-heading">{service.name}</td>
                    <td className="record-subtitle px-5 py-4 text-muted">{service.description}</td>
                    <td data-label="Pricing unit" className="px-5 py-4 text-heading">{service.pricingUnit}</td>
                    <td data-label="Price" className="px-5 py-4 font-medium text-heading">{formatPrice(service.price)}</td>
                    <td className="record-badge px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        service.isAvailable
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {service.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="record-actions px-5 py-4">
                      <div className="flex items-center gap-2">
                        <a
                          href={`/admin/services/${encodeURIComponent(service.id)}/edit`}
                          aria-label={`Edit ${service.name}`}
                          className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-background"
                        >
                          Edit
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleAvailability(service)}
                          disabled={savingId !== null}
                          aria-label={`${service.isAvailable ? 'Deactivate' : 'Activate'} ${service.name}`}
                          className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-heading transition-colors hover:bg-background"
                        >
                          {savingId === service.id ? 'Saving…' : service.isAvailable ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          ariaLabel="Services pagination"
          currentPage={currentPage}
          itemCount={filteredServices.length}
          itemLabel="services"
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          pageCount={pageCount}
          pageSize={pageSize}
        />
      </section>
    </main>
  );
}
