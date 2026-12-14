import { useState } from 'react';
import {
  validateBusinessInfo,
  validateOperatingHours,
} from '../../utils/validateSettings';

const daysOfWeek = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const businessFields = [
  {
    name: 'shopName',
    label: 'Laundry Shop Name',
    type: 'text',
    autoComplete: 'organization',
    placeholder: 'Enter laundry shop name',
  },
  {
    name: 'contactNumber',
    label: 'Contact Number',
    type: 'tel',
    autoComplete: 'tel',
    placeholder: 'Enter contact number',
  },
  {
    name: 'businessEmail',
    label: 'Business Email',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'Enter business email',
  },
  {
    name: 'businessAddress',
    label: 'Business Address',
    type: 'text',
    autoComplete: 'street-address',
    placeholder: 'Enter business address',
  },
];

const createEmptyOperatingHours = () => Object.fromEntries(
  daysOfWeek.map((day) => [
    day,
    { enabled: false, openingTime: '', closingTime: '' },
  ]),
);

export default function SettingsPage() {
  const [businessInfo, setBusinessInfo] = useState({
    shopName: '',
    contactNumber: '',
    businessEmail: '',
    businessAddress: '',
  });
  const [businessErrors, setBusinessErrors] = useState({});
  const [businessMessage, setBusinessMessage] = useState('');
  const [operatingHours, setOperatingHours] = useState(createEmptyOperatingHours);
  const [hoursErrors, setHoursErrors] = useState({});
  const [hoursMessage, setHoursMessage] = useState('');

  const updateBusinessField = (field, value) => {
    setBusinessInfo((current) => ({ ...current, [field]: value }));
    setBusinessErrors((current) => ({ ...current, [field]: '' }));
    setBusinessMessage('');
  };

  const updateHours = (day, field, value) => {
    setOperatingHours((current) => ({
      ...current,
      [day]: { ...current[day], [field]: value },
    }));
    setHoursErrors((current) => ({
      ...current,
      [day]: field === 'enabled'
        ? {}
        : { openingTime: '', closingTime: '' },
    }));
    setHoursMessage('');
  };

  const handleBusinessSubmit = (event) => {
    event.preventDefault();
    const errors = validateBusinessInfo(businessInfo);
    setBusinessErrors(errors);
    setBusinessMessage(
      Object.keys(errors).length === 0
        ? 'Information is valid, but settings are not connected and were not saved.'
        : '',
    );
  };

  const handleHoursSubmit = (event) => {
    event.preventDefault();
    const errors = validateOperatingHours(operatingHours);
    setHoursErrors(errors);
    setHoursMessage(
      Object.keys(errors).length === 0
        ? 'Operating hours are valid, but settings are not connected and were not saved.'
        : '',
    );
  };

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-muted">
          Manage your laundry shop information and operating schedule.
        </p>
      </header>

      <p className="mb-6 text-sm text-muted">
        Settings are not connected to a database and will not be saved.
      </p>

      <div className="space-y-6">
        <section
          aria-label="Business information"
          className="rounded-xl border border-border bg-surface p-5 shadow-sm"
        >
          <div className="mb-5">
            <h2 className="text-base font-semibold">Business Information</h2>
            <p className="mt-1 text-sm text-muted">
              Add the contact details customers use to reach your shop.
            </p>
          </div>
          <form noValidate onSubmit={handleBusinessSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              {businessFields.map((field) => (
                <div key={field.name}>
                  <label
                    htmlFor={`settings-${field.name}`}
                    className="mb-1 block text-sm font-medium text-heading"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`settings-${field.name}`}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    placeholder={field.placeholder}
                    required
                    value={businessInfo[field.name]}
                    onChange={(event) => updateBusinessField(field.name, event.target.value)}
                    aria-invalid={Boolean(businessErrors[field.name])}
                    aria-describedby={
                      businessErrors[field.name]
                        ? `settings-${field.name}-error`
                        : undefined
                    }
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none placeholder:text-muted focus:border-brand"
                  />
                  {businessErrors[field.name] && (
                    <p
                      id={`settings-${field.name}-error`}
                      role="alert"
                      className="mt-1 text-sm text-red-700"
                    >
                      {businessErrors[field.name]}
                    </p>
                  )}
                </div>
              ))}
            </div>
            {businessMessage && (
              <p role="status" className="text-sm text-muted">{businessMessage}</p>
            )}
            <div className="border-t border-border pt-4">
              <button
                type="submit"
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
              >
                Save Business Information
              </button>
            </div>
          </form>
        </section>

        <section
          aria-label="Operating hours"
          className="rounded-xl border border-border bg-surface p-5 shadow-sm"
        >
          <div className="mb-5">
            <h2 className="text-base font-semibold">Operating Hours</h2>
            <p className="mt-1 text-sm text-muted">
              Enable the days your shop is open and set its hours.
            </p>
          </div>
          <form noValidate onSubmit={handleHoursSubmit} className="space-y-4">
            {daysOfWeek.map((day) => (
              <div
                key={day}
                className="grid gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0 md:grid-cols-[minmax(10rem,1fr)_1fr_1fr]"
              >
                <label className="flex items-center gap-3 text-sm font-medium text-heading">
                  <input
                    type="checkbox"
                    checked={operatingHours[day].enabled}
                    onChange={(event) => updateHours(day, 'enabled', event.target.checked)}
                    className="h-4 w-4 accent-brand"
                  />
                  {day}
                </label>
                <div>
                  <label
                    htmlFor={`settings-${day}-opening`}
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    Opening time
                  </label>
                  <input
                    id={`settings-${day}-opening`}
                    type="time"
                    value={operatingHours[day].openingTime}
                    disabled={!operatingHours[day].enabled}
                    onChange={(event) => updateHours(day, 'openingTime', event.target.value)}
                    aria-invalid={Boolean(hoursErrors[day]?.openingTime)}
                    aria-describedby={
                      hoursErrors[day]?.openingTime
                        ? `settings-${day}-opening-error`
                        : undefined
                    }
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  {hoursErrors[day]?.openingTime && (
                    <p
                      id={`settings-${day}-opening-error`}
                      role="alert"
                      className="mt-1 text-sm text-red-700"
                    >
                      {hoursErrors[day].openingTime}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor={`settings-${day}-closing`}
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    Closing time
                  </label>
                  <input
                    id={`settings-${day}-closing`}
                    type="time"
                    value={operatingHours[day].closingTime}
                    disabled={!operatingHours[day].enabled}
                    onChange={(event) => updateHours(day, 'closingTime', event.target.value)}
                    aria-invalid={Boolean(hoursErrors[day]?.closingTime)}
                    aria-describedby={
                      hoursErrors[day]?.closingTime
                        ? `settings-${day}-closing-error`
                        : undefined
                    }
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  {hoursErrors[day]?.closingTime && (
                    <p
                      id={`settings-${day}-closing-error`}
                      role="alert"
                      className="mt-1 text-sm text-red-700"
                    >
                      {hoursErrors[day].closingTime}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {hoursMessage && (
              <p role="status" className="text-sm text-muted">{hoursMessage}</p>
            )}
            <div className="border-t border-border pt-4">
              <button
                type="submit"
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
              >
                Save Operating Hours
              </button>
            </div>
          </form>
        </section>

        <section
          aria-label="General preferences"
          className="rounded-xl border border-border bg-surface p-5 shadow-sm"
        >
          <div className="mb-5">
            <h2 className="text-base font-semibold">General Preferences</h2>
            <p className="mt-1 text-sm text-muted">
              These defaults are currently fixed.
            </p>
          </div>
          <dl className="grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-muted">Currency</dt>
              <dd className="mt-1 text-sm text-heading">PHP (₱)</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted">Time Zone</dt>
              <dd className="mt-1 text-sm text-heading">Asia/Manila (UTC+08:00)</dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
