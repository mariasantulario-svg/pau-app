import { useState, useEffect, useCallback } from 'react';

interface User {
  username: string;
}

interface StoredUser {
  username: string;
  password: string;
}

const USERS_KEY = 'pau-users';
const SESSION_KEY = 'pau-session';

const getStoredUsers = (): StoredUser[] => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveStoredUsers = (users: StoredUser[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restaurar sesión al montar
  useEffect(() => {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) {
      try {
        setUser(JSON.parse(session));
      } catch {
        localStorage.removeItem(SESSION_KEY);
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback((username: string, password: string): { success: boolean; error?: string } => {
    const trimmedUser = username.trim().toLowerCase();
    if (!trimmedUser || !password) {
      return { success: false, error: 'Rellena todos los campos' };
    }

    const users = getStoredUsers();
    const existing = users.find(u => u.username === trimmedUser);

    if (existing) {
      if (existing.password !== password) {
        return { success: false, error: 'Contraseña incorrecta' };
      }
    } else {
      // Nuevo usuario: registrar automáticamente
      users.push({ username: trimmedUser, password });
      saveStoredUsers(users);
    }

    const userData: User = { username: trimmedUser };
    setUser(userData);
    localStorage.setItem(SESSION_KEY, JSON.stringify(userData));
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  return { user, loading, login, logout };
};
