import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav>
      <strong style={{ color: '#fff' }}>SwiftParcel</strong>
      {!token && <Link to="/">Login</Link>}
      {token && role === 'customer' && <Link to="/book">Book Parcel</Link>}
      {token && role === 'customer' && <Link to="/my-parcels">My Parcels</Link>}
      {token && role === 'agent' && <Link to="/agent">Agent Panel</Link>}
      <span className="spacer" />
      {token && <span style={{ color: '#fff' }}>{customer?.name}</span>}
      {token && <button onClick={handleLogout}>Logout</button>}
    </nav>
  );
}
