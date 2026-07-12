import { useState, type FormEvent } from 'react';
import { apiClient, ApiError } from '../api/client';
import { VEHICLE_TYPES, type NewDetectionInput, type VehicleType } from '../types/traffic';

interface AddDetectionFormProps {
  onCreated: () => void;
}

interface FormValues {
  country: string;
  countryCode: string;
  city: string;
  vehicleType: VehicleType;
  speedKph: string;
  confidence: string;
}

const INITIAL_VALUES: FormValues = {
  country: '',
  countryCode: '',
  city: '',
  vehicleType: 'CAR',
  speedKph: '',
  confidence: '0.9',
};

export function AddDetectionForm({ onCreated }: AddDetectionFormProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [success, setSuccess] = useState(false);

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(undefined);
    setSuccess(false);

    const payload: NewDetectionInput = {
      country: values.country.trim(),
      countryCode: values.countryCode.trim().toUpperCase(),
      city: values.city.trim() || undefined,
      vehicleType: values.vehicleType,
      speedKph: values.speedKph ? Number(values.speedKph) : undefined,
      confidence: Number(values.confidence),
    };

    try {
      await apiClient.post('/api/traffic', payload);
      setSuccess(true);
      setValues(INITIAL_VALUES);
      onCreated();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-card">
      <h2>Add a detection</h2>
      <form className="detection-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="country">Country</label>
          <input
            id="country"
            required
            value={values.country}
            onChange={(e) => updateField('country', e.target.value)}
            placeholder="United Arab Emirates"
          />
        </div>

        <div className="form-field">
          <label htmlFor="countryCode">Country code</label>
          <input
            id="countryCode"
            required
            maxLength={2}
            value={values.countryCode}
            onChange={(e) => updateField('countryCode', e.target.value)}
            placeholder="AE"
          />
        </div>

        <div className="form-field">
          <label htmlFor="city">City (optional)</label>
          <input
            id="city"
            value={values.city}
            onChange={(e) => updateField('city', e.target.value)}
            placeholder="Dubai"
          />
        </div>

        <div className="form-field">
          <label htmlFor="vehicleType">Vehicle type</label>
          <select
            id="vehicleType"
            value={values.vehicleType}
            onChange={(e) => updateField('vehicleType', e.target.value as VehicleType)}
          >
            {VEHICLE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="speedKph">Speed (km/h, optional)</label>
          <input
            id="speedKph"
            type="number"
            min={0}
            max={400}
            step="0.1"
            value={values.speedKph}
            onChange={(e) => updateField('speedKph', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="confidence">Confidence (0-1)</label>
          <input
            id="confidence"
            type="number"
            min={0}
            max={1}
            step="0.01"
            required
            value={values.confidence}
            onChange={(e) => updateField('confidence', e.target.value)}
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add detection'}
        </button>

        {error && (
          <p className="form-message form-message--error" role="alert">
            {error}
          </p>
        )}
        {success && !error && (
          <p className="form-message form-message--success">Detection added successfully.</p>
        )}
      </form>
    </section>
  );
}
