import { createContext, useContext, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

type User = {
  username: string;
  role: 'admin' | 'employee';
};

type AuthContextType = {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  async function login(username: string, password: string) {
    // document ID = username
    const ref = doc(db, 'users', username);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      throw new Error('USER_NOT_FOUND');
    }

    const data = snap.data();

    if (data.password !== password) {
      throw new Error('WRONG_PASSWORD');
    }

    setUser({
      username: data.username,
      role: data.role,
    });
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
