import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('auth');
    return saved ? JSON.parse(saved) : { customer: null, token: null, role: null };
  });

  const login = ({ token, customer }) => {
    const next = { customer, token, role: customer.role };
    localStorage.setItem('auth', JSON.stringify(next));
    setAuth(next);
  };
  const logout = () => {
    localStorage.removeItem('auth');
    setAuth({ customer: null, token: null, role: null });
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}
