import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import { getPageItems } from '../../utils/pagination';
import Pagination from '../../common/components/Pagination';
import { customerAmount, customerDate, useCustomers } from '../../utils/useCustomers';
import { normalizePhone } from '../../utils/validateCustomerForm';

export default function CustomersPage() {
  const { data, loading, error } = useCustomers();
  const customers = data ?? [];
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const query = searchQuery.trim().toLowerCase();
  const phone = normalizePhone(query);
  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(query)
    || (phone && normalizePhone(customer.phoneNumber).includes(phone)),
  );
  const pageCount = Math.max(1, Math.ceil(filteredCustomers.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleCustomers = getPageItems(filteredCustomers, currentPage, pageSize);

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-semibold">Customers</h1>
          <p className="mt-1 text-sm text-muted">
            Manage and view your laundry shop customers.
          </p>
        </div>
        <a
          href="/admin/customers/new"
          className="min-h-11 shrink-0 rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
        >
          Create Customer
        </a>
      </header>

      <section
        aria-label="Customers content"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border p-4">
          <label htmlFor="customer-search" className="sr-only">
            Search customers
          </label>
          <div className="relative w-full sm:max-w-md">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 w-4 -translate-y-1/2 text-muted"
            />
            <input
              id="customer-search"
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Name or phone"
              className="h-11 min-w-0 sm:h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-base sm:text-sm text-heading outline-none placeholder:text-muted focus:border-brand"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPage(1);
                }}
                aria-label="Clear customer search"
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
                <th scope="col" className="px-5 py-3 font-medium">Customer Name</th>
                <th scope="col" className="px-5 py-3 font-medium">Phone Number</th>
                <th scope="col" className="px-5 py-3 font-medium">Total Orders</th>
                <th scope="col" className="px-5 py-3 font-medium">Total Spent</th>
                <th scope="col" className="px-5 py-3 font-medium">Date Registered</th>
                <th scope="col" className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted">
                    {error ? <span role="alert">{error}</span>
                      : loading ? 'Loading customers…' : 'No customers registered yet.'}
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted">
                    No customers match your search.
                  </td>
                </tr>
              ) : (
                visibleCustomers.map((customer) => (
                  <tr key={customer.id} className="border-t border-border">
                    <td className="px-5 py-4 font-medium text-heading">{customer.name}</td>
                    <td className="record-subtitle px-5 py-4 text-heading">{customer.phoneNumber}</td>
                    <td data-label="Total orders" className="px-5 py-4 text-heading">{customer.totalOrders}</td>
                    <td data-label="Total spent" className="px-5 py-4 text-heading">{customerAmount(customer.totalSpent)}</td>
                    <td data-label="Registered" className="px-5 py-4 text-muted">{customerDate(customer.dateRegistered)}</td>
                    <td className="record-actions px-5 py-4">
                      <a
                        href={`/admin/customers/${encodeURIComponent(customer.id)}`}
                        aria-label={`View customer details for ${customer.name}`}
                        className="inline-block rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-background"
                      >
                        View Details
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          ariaLabel="Customers pagination"
          currentPage={currentPage}
          itemCount={filteredCustomers.length}
          itemLabel="customers"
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
