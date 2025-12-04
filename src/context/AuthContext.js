import React, { createContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';

export const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      // If auth failed to initialize, skip subscription and leave user null
      setLoading(false);
      return () => {};
    }

    let mounted = true;
    let unsubscribe = null;

    try {
      unsubscribe = onAuthStateChanged(auth, (user) => {
        if (mounted) {
          setUser(user);
          setLoading(false);
        }
      });
    } catch (error) {
      if (mounted) {
        setLoading(false);
      }
    }

    return () => {
      mounted = false;
      try {
        if (unsubscribe && typeof unsubscribe === 'function') {
          unsubscribe();
        }
      } catch (e) {
        // Ignore cleanup errors
      }
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

