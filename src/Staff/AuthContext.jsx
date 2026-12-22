import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { AuthContext } from './useAuth';

// Shares "who is logged in and what is their role" with every staff page.
// NOTE: this only decides what to SHOW. The backend (server/) decides what is ALLOWED.
export function AuthProvider({ children }) {
  // undefined = still checking, null = logged out, object = logged in
  const [session, setSession] = useState(undefined);
  // { id, email, full_name, role, is_active } from the backend
  const [profile, setProfile] = useState(null);

  const applyUser = (user) => {
    setSession(user ? { user } : null);
    setProfile(user || null);
  };

  // 1. Find out if someone is already logged in (the browser sends the login cookie)
  useEffect(() => {
    let cancelled = false;
    api('/auth/me')
      .then((data) => !cancelled && applyUser(data.user))
      .catch(() => !cancelled && applyUser(null));
    return () => {
      cancelled = true;
    };
  }, []);

  const loading = session === undefined;
  // Inactive staff, or staff without a role, get no access (the backend sends role = null)
  const role = profile?.is_active ? profile.role : null;

  // Returns null on success, or { status, message } on failure
  const signIn = async (email, password) => {
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      applyUser(data.user);
      return null;
    } catch (error) {
      return { status: error.status, message: error.message };
    }
  };

  const signOut = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // Even if the server can't be reached, show the user as logged out
    }
    applyUser(null);
  };

  return (
    <AuthContext.Provider value={{ session, profile, role, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
