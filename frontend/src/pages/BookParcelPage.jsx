import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { calcCharge } from '../utils/charge.js';

const API = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API}/hubs`)
      .then((r) => r.json())
      .then((json) => setHubs(json.data.filter((h) => h.isOperational)))
      .catch(() => setError('Could not load hubs'));
  }, []);

  // derived during render - NOT stored in state
  const weight = parseFloat(weightKg);
  const estimate = weight > 0 ? calcCharge(weight, serviceType) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setTrackingId(''); setSubmitting(true);
    try {
      const res = await fetch(`${API}/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: weight, serviceType })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setTrackingId(json.data.trackingId);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Book a parcel</h2>
      <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
        <option value="">Select origin hub</option>
        {hubs.map((h) => <option key={h._id} value={h._id}>{h.name} ({h.city})</option>)}
      </select>
      <input placeholder="Destination city" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />
      <input type="number" step="0.1" min="0.1" max="30" placeholder="Weight (kg)" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required />
      <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
        <option value="standard">Standard</option>
        <option value="express">Express</option>
      </select>
      <strong>Estimated charge: ₹{estimate}</strong>
      {error && <p className="error">{error}</p>}
      {trackingId && <p className="ok">Booked! Tracking ID: <strong>{trackingId}</strong></p>}
      <button className="primary" disabled={submitting}>{submitting ? 'Booking…' : 'Book parcel'}</button>
    </form>
  );
}
