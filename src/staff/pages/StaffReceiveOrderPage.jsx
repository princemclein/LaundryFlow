import TrackingCode from '../../common/components/TrackingCode';
import { pricingUnits } from '../../utils/validateServiceForm';
import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import { validateCustomerForm } from '../../utils/validateCustomerForm';
import { useServices } from '../../utils/useServices';
import { useCustomers } from '../../utils/useCustomers';
import { api } from '../../utils/api';
import {
  calculateLineTotal,
  calculateOrderTotal,
  isValidOrderQuantity,
} from '../utils/orderCalculations';

const currency = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
});

const fieldClassName = 'h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand';

function getQuantityStep(pricingUnit) {
  if (/kg|kilo|kilogram/i.test(pricingUnit)) return '0.001';
  if (/piece|load/i.test(pricingUnit)) return '1';
  return 'any';
}

export default function StaffReceiveOrderPage() {
  const { data, setData: setCustomers, error: customerError, loading: loadingCustomers } = useCustomers({ selection: true });
  const availableCustomers = data ?? [];
  const [registering, setRegistering] = useState(false);
  const { services: availableServices, loading, loadError } = useServices({ availableOnly: true });
  const [mode, setCustomerMode] = useState(null);
  const customerMode = mode ?? (data?.length === 0 ? 'new' : 'existing');
  const [customerId, setCustomerId] = useState('');
  const [newCustomer, setNewCustomer] = useState({ name: '', phoneNumber: '' });
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [items, setItems] = useState([]);
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [errors, setErrors] = useState({});
  const [confirmed, setConfirmed] = useState(null);
  const [saving, setSaving] = useState(false);
  const [staff, setStaff] = useState(null);
  const [staffId, setStaffId] = useState('');
  const [staffError, setStaffError] = useState('');
  const [estimatedCompletion, setEstimatedCompletion] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api('staff?selection=true', { signal })
      .then(setStaff)
      .catch((err) => { if (!signal.aborted) setStaffError(err.message); });
    return () => controller.abort();
  }, []);

  const selectedCustomer = availableCustomers.find(
    (customer) => String(customer.id) === customerId,
  );
  const totalAmount = calculateOrderTotal(items);
  const paidAmount = Number(amountPaid) || 0;
  const remainingBalance = Math.max(0, totalAmount - paidAmount);
  const clearError = (field) => {
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const registerCustomer = async () => {
    if (registering || loadingCustomers) return;
    const validation = validateCustomerForm(newCustomer);
    setErrors((current) => ({ ...current, customer: '', name: '', phoneNumber: '', ...validation }));
    if (Object.keys(validation).length) return;
    setRegistering(true);
    try {
      const saved = await api('customers', { method: 'POST', body: newCustomer });
      setCustomers((current) => [saved, ...(current ?? [])]);
      setCustomerId(String(saved.id));
      setCustomerMode('existing');
      setNewCustomer({ name: '', phoneNumber: '' });
    } catch (error) {
      setErrors((current) => ({ ...current, ...(error.errors ?? { customer: error.message }) }));
    } finally {
      setRegistering(false);
    }
  };

  const addItem = () => {
    const service = availableServices.find(
      (candidate) => String(candidate.id) === selectedServiceId,
    );
    if (!service || items.some((item) => String(item.service.id) === selectedServiceId)) {
      return;
    }

    setItems((current) => [...current, { service, quantity: '1' }]);
    setSelectedServiceId('');
    clearError('items');
  };

  const updateQuantity = (serviceId, quantity) => {
    setItems((current) => current.map((item) => (
      String(item.service.id) === String(serviceId)
        ? { ...item, quantity }
        : item
    )));
    clearError('items');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving || registering) return;
    const nextErrors = {};
    if (!staffId) nextErrors.staff = 'Choose the staff member receiving the order.';
    if (customerMode === 'existing' && !selectedCustomer) {
      nextErrors.customer = 'Select an existing customer.';
    }
    if (customerMode === 'new') {
      nextErrors.customer = 'Save the new customer before confirming the order.';
    }
    if (items.length === 0) {
      nextErrors.items = 'Add at least one available service.';
    } else if (items.some((item) => (
      !isValidOrderQuantity(item.quantity, item.service.pricingUnit)
    ))) {
      nextErrors.items = 'Enter a valid quantity greater than zero for each service. Piece and load quantities must be whole numbers.';
    }
    if (amountPaid.trim() !== '' && (
      !Number.isFinite(Number(amountPaid))
      || Number(amountPaid) < 0
      || Number(amountPaid) > totalAmount
    )) {
      nextErrors.amountPaid = 'Amount paid must be between zero and the total amount.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSaving(true);
    try {
      const saved = await api('orders', {
        method: 'POST',
        body: {
          staffId, customerId, estimatedCompletion: estimatedCompletion || null,
          amountPaid: paidAmount, paymentMethod,
          items: items.map(({ service, quantity }) => ({
            serviceId: service.id, quantity, price: service.price,
            unit: Object.keys(pricingUnits).find((key) => pricingUnits[key] === service.pricingUnit),
          })),
        },
      });
      setConfirmed(saved);
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setSaving(false);
    }
  };

  const customerName = selectedCustomer?.name;
  const customerPhone = selectedCustomer?.phoneNumber;

  return (
    <div className="space-y-6">
      {confirmed ? (
        <section
          aria-labelledby="receive-order-confirmed-heading"
          className="max-w-3xl rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6"
        >
          <h2 id="receive-order-confirmed-heading" className="text-xl font-semibold">
            Order received
          </h2>
          <p role="status" className="mt-2 text-sm text-muted">
            Order saved. Share the tracking number or QR code with the customer.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-border p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Tracking number
              </p>
              <p className="mt-2 text-sm font-medium text-heading">
                {confirmed.trackingNumber}
              </p>
            </div>
            <TrackingCode number={confirmed.trackingNumber} />
          </div>
          <dl className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
            <div className="flex flex-wrap justify-between gap-2 sm:gap-4">
              <dt className="text-muted">Customer</dt>
              <dd className="min-w-0 wrap-break-word text-right font-medium text-heading">{customerName}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 sm:gap-4">
              <dt className="text-muted">Contact number</dt>
              <dd className="min-w-0 wrap-break-word text-right font-medium text-heading">{customerPhone}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Services</dt>
              <dd className="text-right font-medium text-heading">{items.length}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Amount paid</dt>
              <dd className="text-right font-medium text-heading">
                {currency.format(confirmed.amountPaidValue)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Remaining balance</dt>
              <dd className="text-right font-medium text-heading">
                {currency.format(confirmed.outstandingBalance)}
              </dd>
            </div>
          </dl>
          <a
            href={`/staff/orders/${confirmed.trackingNumber}`}
            className="mt-6 inline-block w-full rounded-lg border border-border px-4 py-2.5 text-center text-sm font-medium text-heading transition-colors hover:bg-background sm:w-auto"
          >
            View Order
          </a>
        </section>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <fieldset disabled={saving} className="min-w-0 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-6">
            <section
              aria-labelledby="customer-information-heading"
              className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
            >
              <h2 id="customer-information-heading" className="font-semibold">
                Customer information
              </h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {[
                  ['existing', 'Existing customer'],
                  ['new', 'Register new customer'],
                ].map(([value, label]) => (
                  <label key={value} className="flex items-center gap-2 text-sm text-heading">
                    <input
                      type="radio"
                      name="customer-mode"
                      disabled={registering}
                      value={value}
                      checked={customerMode === value}
                      onChange={() => {
                        setCustomerMode(value);
                        clearError('customer');
                        clearError('name');
                        clearError('phoneNumber');
                      }}
                      className="accent-brand"
                    />
                    {label}
                  </label>
                ))}
              </div>

              {customerMode === 'existing' ? (
                availableCustomers.length > 0 ? (
                  <div className="mt-4">
                    <label htmlFor="existing-customer" className="mb-1 block text-sm font-medium text-heading">
                      Select customer
                    </label>
                    <select
                      id="existing-customer"
                      value={customerId}
                      onChange={(event) => {
                        setCustomerId(event.target.value);
                        clearError('customer');
                      }}
                      className={fieldClassName}
                      aria-invalid={Boolean(errors.customer)}
                    >
                      <option value="">Choose a customer</option>
                      {availableCustomers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} — {customer.phoneNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <p className="mt-4 rounded-lg border border-dashed border-border p-4 text-sm text-muted">
                    {customerError || (loadingCustomers ? 'Loading customers…' : 'No customers registered yet.')}
                  </p>
                )
              ) : (
                <fieldset disabled={registering} className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="new-customer-name" className="mb-1 block text-sm font-medium text-heading">
                      Customer name
                    </label>
                    <input
                      id="new-customer-name"
                      maxLength={150}
                      autoComplete="name"
                      value={newCustomer.name}
                      onChange={(event) => {
                        setNewCustomer((current) => ({ ...current, name: event.target.value }));
                        clearError('name');
                      }}
                      aria-invalid={Boolean(errors.name)}
                      className={fieldClassName}
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1 text-sm text-red-700">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="new-customer-phone" className="mb-1 block text-sm font-medium text-heading">
                      Contact number
                    </label>
                    <input
                      id="new-customer-phone"
                      type="tel"
                      autoComplete="tel"
                      value={newCustomer.phoneNumber}
                      onChange={(event) => {
                        setNewCustomer((current) => ({
                          ...current,
                          phoneNumber: event.target.value,
                        }));
                        clearError('phoneNumber');
                      }}
                      aria-invalid={Boolean(errors.phoneNumber)}
                      className={fieldClassName}
                    />
                    {errors.phoneNumber && (
                      <p role="alert" className="mt-1 text-sm text-red-700">
                        {errors.phoneNumber}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={registerCustomer}
                    disabled={loadingCustomers || registering}
                    className="min-h-11 rounded-lg bg-brand px-4 text-sm font-medium text-on-brand disabled:opacity-60 sm:justify-self-start"
                  >
                    {registering ? 'Saving…' : 'Save Customer'}
                  </button>
                </fieldset>
              )}
              {errors.customer && (
                <p role="alert" className="mt-2 text-sm text-red-700">{errors.customer}</p>
              )}
              {customerMode === 'existing' && selectedCustomer && (
                <p className="mt-3 text-sm text-muted">
                  Contact number: {selectedCustomer.phoneNumber}
                </p>
              )}
            </section>

            <section
              aria-labelledby="laundry-services-heading"
              className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
            >
              <h2 id="laundry-services-heading" className="font-semibold">
                Laundry services
              </h2>
              {loadError ? (
                <p role="alert" className="mt-4 text-sm text-red-700">{loadError}</p>
              ) : availableServices.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-border p-4 text-sm text-muted">
                  {loading ? 'Loading services…' : 'No active services. Ask an admin to make a service available.'}
                </p>
              ) : (
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <div className="min-w-0 flex-1">
                    <label htmlFor="order-service" className="mb-1 block text-sm font-medium text-heading">
                      Add a service
                    </label>
                    <select
                      id="order-service"
                      value={selectedServiceId}
                      onChange={(event) => setSelectedServiceId(event.target.value)}
                      className={fieldClassName}
                    >
                      <option value="">Choose service</option>
                      {availableServices.map((service) => (
                        <option
                          key={service.id}
                          value={service.id}
                          disabled={items.some(
                            (item) => String(item.service.id) === String(service.id),
                          )}
                        >
                          {service.name} — {currency.format(Number(service.price))} / {service.pricingUnit}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={addItem}
                    disabled={!selectedServiceId}
                    className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:self-end"
                  >
                    <FontAwesomeIcon icon={faPlus} aria-hidden="true" className="mr-2" />
                    Add service
                  </button>
                </div>
              )}
              {errors.items && (
                <p role="alert" className="mt-3 text-sm text-red-700">{errors.items}</p>
              )}

              {items.length > 0 && (
                <ul className="mt-5 divide-y divide-border border-y border-border">
                  {items.map(({ service, quantity }) => (
                    <li key={service.id} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_8rem_auto] sm:items-end">
                      <div className="min-w-0">
                        <p className="wrap-break-word font-medium text-heading">{service.name}</p>
                        <p className="mt-1 text-xs text-muted">
                          {currency.format(Number(service.price))} / {service.pricingUnit}
                        </p>
                      </div>
                      <div>
                        <label
                          htmlFor={`quantity-${service.id}`}
                          className="mb-1 block text-xs font-medium text-muted"
                        >
                          Quantity ({service.pricingUnit})
                        </label>
                        <input
                          id={`quantity-${service.id}`}
                          type="number"
                          min={getQuantityStep(service.pricingUnit)}
                          step={getQuantityStep(service.pricingUnit)}
                          value={quantity}
                          onChange={(event) => updateQuantity(service.id, event.target.value)}
                          aria-label={`Quantity for ${service.name}`}
                          className={fieldClassName}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:pb-2">
                        <span className="text-sm font-medium text-heading">
                          {currency.format(calculateLineTotal(service.price, quantity || 0))}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setItems((current) => current.filter(
                              (item) => item.service.id !== service.id,
                            ));
                            clearError('items');
                          }}
                          aria-label={`Remove ${service.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background hover:text-red-700"
                        >
                          <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-6">
            <section
              aria-labelledby="order-summary-heading"
              className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5 xl:sticky xl:top-8"
            >
              <h2 id="order-summary-heading" className="font-semibold">Order summary</h2>
              {items.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  Add services to see quantities, prices, and totals.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {items.map(({ service, quantity }) => (
                    <li key={service.id} className="flex justify-between gap-3 text-sm">
                      <span className="min-w-0 wrap-break-word text-muted">
                        {service.name}
                        <span className="block text-xs">
                          {quantity || 0} {service.pricingUnit} × {currency.format(Number(service.price))}
                        </span>
                      </span>
                      <span className="shrink-0 font-medium text-heading">
                        {currency.format(calculateLineTotal(service.price, quantity || 0))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-medium text-heading">{currency.format(totalAmount)}</dd>
                </div>
                <div className="flex justify-between gap-3 text-base">
                  <dt className="font-semibold text-heading">Total Amount</dt>
                  <dd className="font-semibold text-heading">{currency.format(totalAmount)}</dd>
                </div>
              </dl>

              <div className="mt-5 space-y-4 border-t border-border pt-5">
                <h3 className="text-sm font-semibold text-heading">Initial payment</h3>
                <div>
                  <label htmlFor="amount-paid" className="mb-1 block text-sm font-medium text-heading">
                    Amount paid
                  </label>
                  <input
                    id="amount-paid"
                    type="number"
                    min="0"
                    max={totalAmount}
                    step="0.01"
                    value={amountPaid}
                    onChange={(event) => {
                      setAmountPaid(event.target.value);
                      clearError('amountPaid');
                    }}
                    aria-invalid={Boolean(errors.amountPaid)}
                    className={fieldClassName}
                  />
                  {errors.amountPaid && (
                    <p role="alert" className="mt-1 text-sm text-red-700">{errors.amountPaid}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="payment-method" className="mb-1 block text-sm font-medium text-heading">
                    Payment method
                  </label>
                  <select
                    id="payment-method"
                    value={paymentMethod}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className={fieldClassName}
                  >
                    <option value="Cash">Cash</option>
                    <option value="GCash">GCash</option>
                  </select>
                </div>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted">Remaining balance</span>
                  <span className="font-semibold text-heading">
                    {currency.format(remainingBalance)}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <label className="block text-sm font-medium" htmlFor="receiving-staff">Received by</label>
                <select id="receiving-staff" value={staffId} className={fieldClassName}
                  onChange={(event) => { setStaffId(event.target.value); clearError('staff'); }}>
                  <option value="">{staff ? 'Choose staff member' : 'Loading staff…'}</option>
                  {staff?.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                </select>
                {(staffError || errors.staff || staff?.length === 0) && (
                  <p role="alert" className="text-sm text-red-700">
                    {staffError || (staff?.length === 0 ? 'Ask an admin to activate a staff member.' : errors.staff)}
                  </p>
                )}
                <label className="block text-sm font-medium" htmlFor="estimated-completion">Estimated completion (optional)</label>
                <input type="date" id="estimated-completion" className={fieldClassName}
                  value={estimatedCompletion} onChange={(event) => setEstimatedCompletion(event.target.value)} />
                {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
              </div>

              <div className="mt-6 flex flex-col gap-2 border-t border-border pt-5">
                <button
                  type="submit"
                  disabled={saving || registering}
                  className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-opacity hover:opacity-90"
                >
                  {saving ? 'Saving…' : 'Confirm Order'}
                </button>
                <a
                  href="/staff/orders"
                  className="rounded-lg border border-border px-4 py-2.5 text-center text-sm font-medium text-heading transition-colors hover:bg-background"
                >
                  Cancel
                </a>
              </div>
              <p className="mt-3 text-xs text-muted">
                Confirming saves this order and any initial payment.
              </p>
            </section>
          </aside>
          </fieldset>
        </form>
      )}
    </div>
  );
}
