const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#f97316',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280'
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <div className="card">
      <div className="row">
        <strong>{trackingId}</strong>
        <span className="pill" style={{ background: STATUS_COLORS[status] }}>{status}</span>
      </div>
      <div>
        To: {destinationCity} {serviceType === 'express' && <span className="tag">EXPRESS</span>}
      </div>
      <div>Weight: {weightKg} kg · Service: {serviceType}</div>
      <div>Charge: ₹{charge}</div>
      {status === 'booked' && (
        <button onClick={() => onCancel(trackingId)} style={{ width: 'fit-content' }}>Cancel</button>
      )}
    </div>
  );
}
