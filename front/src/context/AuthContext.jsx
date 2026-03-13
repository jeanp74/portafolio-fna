import {
  startTransition,
  useEffect,
  useState,
} from 'react';
import { AuthContext } from './authContext.js';
import { authService } from '../services/authService.js';
import { setAuthToken } from '../services/http.js';

const STORAGE_KEY = 'fna_auth_token';

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  function persistToken(nextToken) {
    if (nextToken) {
      localStorage.setItem(STORAGE_KEY, nextToken);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    setAuthToken(nextToken);
    setTokenState(nextToken);
  }

  function logout() {
    persistToken(null);
    setUser(null);
    setLoading(false);
  }

  useEffect(() => {
    setAuthToken(token);

    if (!token) {
      return;
    }

    let cancelled = false;

    // Rehidratamos la sesión al recargar para mantener la SPA consistente.
    authService
      .me()
      .then((response) => {
        if (!cancelled) {
          startTransition(() => {
            setUser(response.user);
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          persistToken(null);
          setUser(null);
          setLoading(false);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function login(credentials) {
    setLoading(true);
    const response = await authService.login(credentials);
    persistToken(response.token);
    setUser(response.user);
    return response.user;
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token && user),
        setUser,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
