import { useState } from 'react';

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  const interval = Number(values.intervalMinutes);
  const grace = Number(values.graceMinutes);

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Name must be 2 to 100 characters';
  }
  if (!Number.isInteger(interval) || interval < 1) {
    errors.intervalMinutes = 'Interval must be a whole number of at least 1';
  }
  if (!Number.isInteger(grace) || grace < 0) {
    errors.graceMinutes = 'Grace must be a whole number of 0 or more';
  }
  return errors;
}

export default function JobForm({ initial, onSubmit, submitLabel = 'Save' }) {
  const [values, setValues] = useState({
    name: initial?.name ?? '',
    intervalMinutes: initial?.intervalMinutes ?? 60,
    graceMinutes: initial?.graceMinutes ?? 5,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    setServerError('');

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        intervalMinutes: Number(values.intervalMinutes),
        graceMinutes: Number(values.graceMinutes),
      });
    } catch (err) {
      // Show the server's message plus its detail list, if any
      const extra = err.details?.length ? `: ${err.details.join(', ')}` : '';
      setServerError(`${err.message}${extra}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} />
        {errors.name && <p role="alert">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="intervalMinutes">Expected every (minutes)</label>
        <input
          id="intervalMinutes"
          name="intervalMinutes"
          type="number"
          min="1"
          value={values.intervalMinutes}
          onChange={handleChange}
        />
        {errors.intervalMinutes && <p role="alert">{errors.intervalMinutes}</p>}
      </div>

      <div>
        <label htmlFor="graceMinutes">Grace period (minutes)</label>
        <input
          id="graceMinutes"
          name="graceMinutes"
          type="number"
          min="0"
          value={values.graceMinutes}
          onChange={handleChange}
        />
        {errors.graceMinutes && <p role="alert">{errors.graceMinutes}</p>}
      </div>

      {serverError && <p role="alert">{serverError}</p>}

      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}