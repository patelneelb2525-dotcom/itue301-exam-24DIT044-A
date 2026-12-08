import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ParcelCard from '../components/ParcelCard.jsx';

const API = import.meta.env.VITE_API_URL;
const STATUSES = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/parcels/my`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401) { logout(); navigate('/'); return; }
        if (!res.ok) throw new Error('failed');
        const json = await res.json();
        setParcels(json.data);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    try {
      const res = await fetch(`${API}/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) { logout(); navigate('/'); return; }
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? json.data : p))); // no re-fetch
    } catch (err) {
      alert(err.message);
    }
  };

  // derived at render time; full array stays in state
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return <p>Loading your parcels…</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div>
      <div className="row">
        <h2>My parcels</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {visible.length === 0 && <p>No parcels to show.</p>}
      {visible.map((p) => (
        <ParcelCard
          key={p._id}
          trackingId={p.trackingId}
          destinationCity={p.destinationCity}
          weightKg={p.weightKg}
          serviceType={p.serviceType}
          status={p.status}
          charge={p.charge}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}
