import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from '../api.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) return setReady(true);
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch((e) => { if (e.status === 401) setToken(null); })
      .finally(() => setReady(true));
  }, []);

  const login = useCallback(async (email, password) => {
    const d = await api('/auth/login', { method: 'POST', body: { email, password } });
    setToken(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const d = await api('/auth/register', { method: 'POST', body: { name, email, password } });
    setToken(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  const logout = useCallback(() => { setToken(null); setUser(null); }, []);

  const isSaved = useCallback((id) => !!user?.saved?.some((s) => String(s) === String(id)), [user]);
  const toggleSave = useCallback(async (id) => {
    const d = await api(`/auth/saved/${id}`, { method: 'POST' });
    setUser(d.user);
    return d.saved;
  }, []);

  const value = useMemo(() => ({ user, ready, login, register, logout, setUser, isSaved, toggleSave }), [user, ready, login, register, logout, isSaved, toggleSave]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
