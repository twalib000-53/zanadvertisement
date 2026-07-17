import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, fetchMe } from '../api/auth';

const AuthContext = createContext(null);

/**
 * WHY localStorage IS ACCEPTABLE FOR A COURSEWORK PROJECT:
 *
 * In production, httpOnly cookies are the gold standard for storing JWTs
 * because they are immune to XSS attacks (JavaScript can't read them).
 * However, for a coursework/demo project:
 *
 * 1. The project runs on localhost (no real users, no real data at stake).
 * 2. httpOnly cookies require server-side cookie configuration (SameSite,
 *    Secure, CSRF tokens) which adds significant complexity.
 * 3. localStorage is the standard approach in tutorials and coursework
 *    because it's simple to implement and debug.
 * 4. The priority here is demonstrating React auth flow concepts, not
 *    production-grade security.
 *
 * If this were deployed to production, we would switch to httpOnly cookies
 * with CSRF protection and remove all localStorage token storage.
 */

function getStoredTokens() {
  try {
    const access = localStorage.getItem('access_token');
    const refresh = localStorage.getItem('refresh_token');
    if (access && refresh) return { access, refresh };
  } catch {
    // localStorage unavailable (e.g. private browsing in some browsers)
  }
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [tokens, setTokens] = useState(() => getStoredTokens());
  const [loading, setLoading] = useState(true);

  const storeTokens = useCallback((newTokens) => {
    setTokens(newTokens);
    try {
      localStorage.setItem('access_token', newTokens.access);
      localStorage.setItem('refresh_token', newTokens.refresh);
    } catch {
      // silently fail if localStorage unavailable
    }
  }, []);

  const clearTokens = useCallback(() => {
    setTokens(null);
    setUser(null);
    try {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    } catch {
      // silently fail
    }
  }, []);

  // On mount, if we have stored tokens, verify them by fetching /me
  useEffect(() => {
    if (!tokens) {
      setLoading(false);
      return;
    }
    fetchMe()
      .then(setUser)
      .catch(() => clearTokens())
      .finally(() => setLoading(false));
  }, [tokens, clearTokens]);

  const login = useCallback(
    async (username, password) => {
      const data = await loginUser(username, password);
      storeTokens(data.tokens);
      setUser(data.user);
      return data;
    },
    [storeTokens],
  );

  const register = useCallback(
    async (formData) => {
      const data = await registerUser(formData);
      storeTokens(data.tokens);
      setUser(data.user);
      return data;
    },
    [storeTokens],
  );

  const logout = useCallback(() => {
    clearTokens();
  }, [clearTokens]);

  const value = {
    user,
    tokens,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
