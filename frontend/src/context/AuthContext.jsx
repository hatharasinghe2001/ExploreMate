import { useCallback, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY } from '../services/api';
import * as authService from '../services/authService';

import { AuthContext } from './authContextValue';

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage unavailable: the session just won't survive a reload.
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // While a saved token is being checked we don't know yet if the user is signed in.
  const [checking, setChecking] = useState(() => Boolean(readToken()));

  // On first load, confirm a saved token is still valid.
  useEffect(() => {
    if (!readToken()) return;
    authService
      .getMe()
      .then(setUser)
      .catch(() => writeToken(null))
      .finally(() => setChecking(false));
  }, []);

  const login = useCallback(async (username, password) => {
    const { token, user: signedIn } = await authService.login(username, password);
    writeToken(token);
    setUser(signedIn);
    return signedIn;
  }, []);

  const logout = useCallback(() => {
    writeToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAdmin: user?.role === 'admin', checking, login, logout }),
    [user, checking, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
