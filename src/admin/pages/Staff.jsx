import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import Pagination from '../../common/components/Pagination';
import { validateStaffForm } from '../../utils/validateStaffForm';

const emptyValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const formatDateAdded = (dateAdded) => {
  if (!dateAdded) return 'Not available';

  const date = new Date(dateAdded);
  if (Number.isNaN(date.getTime())) return dateAdded;

  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(date);
};

export default function StaffPage({ staff: initialStaff = [] }) {
  const [staff, setStaff] = useState(initialStaff);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [formMode, setFormMode] = useState('');
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');

  const query = searchQuery.trim().toLowerCase();
  const filteredStaff = staff.filter((member) => {
    const matchesSearch = !query
      || member.name.toLowerCase().includes(query)
      || member.email.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'all'
      || member.status.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const pageCount = Math.max(1, Math.ceil(filteredStaff.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstStaffIndex = (currentPage - 1) * pageSize;
  const visibleStaff = filteredStaff.slice(firstStaffIndex, firstStaffIndex + pageSize);

  const closeForm = () => {
    setFormMode('');
    setEditingStaffId(null);
    setValues(emptyValues);
    setErrors({});
  };

  const openCreateForm = () => {
    setNotice('');
    setValues(emptyValues);
    setErrors({});
    setFormMode('create');
  };

  const openEditForm = (member) => {
    setNotice('');
    setEditingStaffId(member.id);
    setValues({ ...emptyValues, name: member.name, email: member.email });
    setErrors({});
    setFormMode('edit');
  };

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setNotice('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateStaffForm(values, formMode === 'edit');
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (formMode === 'edit') {
      setStaff((current) => current.map((member) => (
        member.id === editingStaffId
          ? { ...member, name: values.name.trim(), email: values.email.trim() }
          : member
      )));
      closeForm();
      setNotice('Staff details updated for this session only. Changes are not saved.');
      return;
    }

    closeForm();
    setNotice('Account creation is not connected. No account was created or password saved.');
  };

  const toggleStaffStatus = (member) => {
    const nextStatus = member.status === 'Active' ? 'Deactivated' : 'Active';
    const confirmation = member.status === 'Active'
      ? `Deactivate ${member.name}? Their existing orders and activity history will remain associated with them.`
      : `Reactivate ${member.name}?`;

    if (!window.confirm(confirmation)) return;

    setStaff((current) => current.map((currentMember) => (
      currentMember.id === member.id
        ? { ...currentMember, status: nextStatus }
        : currentMember
    )));
    setNotice(`Staff account ${nextStatus.toLowerCase()} for this session only. Changes are not saved.`);
  };

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-semibold">Staff Management</h1>
          <p className="mt-1 text-sm text-muted">
            Manage staff accounts and their access status.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="min-h-11 shrink-0 rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
        >
          Add Staff
        </button>
      </header>

      <p className="mb-4 text-sm text-muted">
        Changes are temporary. Account creation and password storage are not connected.
      </p>
      {notice && (
        <p role="status" className="mb-4 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted">
          {notice}
        </p>
      )}

      <section
        aria-label="Staff list"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="flex flex-wrap items-end gap-3 border-b border-border p-4">
          <div className="w-full sm:max-w-md">
            <label htmlFor="staff-search" className="sr-only">
              Search by staff name or email
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 w-4 -translate-y-1/2 text-muted"
              />
              <input
                id="staff-search"
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Name or email"
                className="h-11 min-w-0 sm:h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-base sm:text-sm text-heading outline-none placeholder:text-muted focus:border-brand"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear staff search"
                  className="absolute right-0 top-1/2 flex size-11 sm:size-10 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-heading"
                >
                  <FontAwesomeIcon icon={faXmark} aria-hidden="true" className="w-3" />
                </button>
              )}
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="staff-status-filter" className="mb-1 block text-xs font-medium text-muted">
              Account status
            </label>
            <select
              id="staff-status-filter"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="h-11 min-w-0 sm:h-10 w-full sm:w-44 rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="deactivated">Deactivated</option>
            </select>
          </div>
        </div>

        <div className="@container">
          <table className="w-full wrap-anywhere @max-[50rem]:record-cards text-left text-sm">
            <thead className="bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Staff Name</th>
                <th scope="col" className="px-5 py-3 font-medium">Email Address</th>
                <th scope="col" className="px-5 py-3 font-medium">Account Status</th>
                <th scope="col" className="px-5 py-3 font-medium">Date Added</th>
                <th scope="col" className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-muted">
                    No staff records are available.
                  </td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-muted">
                    No staff match the active search or status filter.
                  </td>
                </tr>
              ) : (
                visibleStaff.map((member) => (
                  <tr key={member.id} className="border-t border-border">
                    <td className="px-5 py-4 font-medium text-heading">{member.name}</td>
                    <td className="record-subtitle px-5 py-4 text-heading">{member.email}</td>
                    <td className="record-badge px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        member.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td data-label="Date added" className="px-5 py-4 text-muted">{formatDateAdded(member.dateAdded)}</td>
                    <td className="record-actions px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(member)}
                          aria-label={`Edit ${member.name}`}
                          className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-background"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStaffStatus(member)}
                          aria-label={`${member.status === 'Active' ? 'Deactivate' : 'Activate'} ${member.name}`}
                          className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-heading transition-colors hover:bg-background"
                        >
                          {member.status === 'Active' ? 'Deactivate' : 'Activate'}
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
          ariaLabel="Staff pagination"
          currentPage={currentPage}
          itemCount={filteredStaff.length}
          itemLabel="staff members"
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          pageCount={pageCount}
          pageSize={pageSize}
        />
      </section>

      {formMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="staff-form-title"
            className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-xl border border-border bg-surface p-5 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <h2 id="staff-form-title" className="text-xl font-semibold">
                {formMode === 'create' ? 'Add Staff' : 'Edit Staff'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close staff form"
                className="rounded-lg px-2 py-1 text-muted hover:bg-background hover:text-heading"
              >
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </button>
            </div>
            <form noValidate onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="staff-name" className="mb-1 block text-sm font-medium text-heading">
                  Full Name
                </label>
                <input
                  id="staff-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={values.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'staff-name-error' : undefined}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
                />
                {errors.name && (
                  <p id="staff-name-error" role="alert" className="mt-1 text-sm text-red-700">{errors.name}</p>
                )}
              </div>
              <div>
                <label htmlFor="staff-email" className="mb-1 block text-sm font-medium text-heading">
                  Email Address
                </label>
                <input
                  id="staff-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={values.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'staff-email-error' : undefined}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
                />
                {errors.email && (
                  <p id="staff-email-error" role="alert" className="mt-1 text-sm text-red-700">{errors.email}</p>
                )}
              </div>
              {formMode === 'create' && (
                <>
                  <div>
                    <label htmlFor="staff-password" className="mb-1 block text-sm font-medium text-heading">
                      Password
                    </label>
                    <input
                      id="staff-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      value={values.password}
                      onChange={(event) => updateField('password', event.target.value)}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'staff-password-error' : undefined}
                      className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
                    />
                    {errors.password && (
                      <p id="staff-password-error" role="alert" className="mt-1 text-sm text-red-700">{errors.password}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="staff-confirm-password" className="mb-1 block text-sm font-medium text-heading">
                      Confirm Password
                    </label>
                    <input
                      id="staff-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      value={values.confirmPassword}
                      onChange={(event) => updateField('confirmPassword', event.target.value)}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={
                        errors.confirmPassword ? 'staff-confirm-password-error' : undefined
                      }
                      className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
                    />
                    {errors.confirmPassword && (
                      <p id="staff-confirm-password-error" role="alert" className="mt-1 text-sm text-red-700">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </>
              )}
              <div className="flex items-center gap-3 border-t border-border pt-4">
                <button
                  type="submit"
                  className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
                >
                  {formMode === 'create' ? 'Add Staff' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-heading transition-colors hover:bg-background"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
