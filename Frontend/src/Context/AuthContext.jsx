import { useEffect, useState } from 'react';
import { initialShops, initialUsers } from '../Data/sampleData';
import { apiRequest, getToken, setToken } from '../services/api';
import { AuthContext } from './contexts';

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(initialUsers);
  const [shops, setShops] = useState(initialShops);
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getToken()));

  useEffect(() => {
    let active = true;

    apiRequest('/api/shops')
      .then((data) => {
        if (active && Array.isArray(data.shops)) {
          setShops(data.shops);
        }
      })
      .catch(() => {
        // Keep fallback shops if backend is offline
      });

    if (getToken()) {
      apiRequest('/api/auth/me')
        .then((data) => {
          if (!active) return;
          setCurrentUser(data.user);
          if (data.shop) {
            setShops((prev) => {
              const exists = prev.some((s) => s.sellerId === data.shop.sellerId);
              return exists
                ? prev.map((s) => (s.sellerId === data.shop.sellerId ? data.shop : s))
                : [...prev, data.shop];
            });
          }
        })
        .catch(() => {
          setToken(null);
          if (active) setCurrentUser(null);
        })
        .finally(() => {
          if (active) setAuthLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, []);

  const syncShop = (shop) => {
    if (!shop) return;
    setShops((prev) => {
      const exists = prev.some((s) => s.sellerId === shop.sellerId);
      return exists
        ? prev.map((s) => (s.sellerId === shop.sellerId ? shop : s))
        : [...prev, shop];
    });
  };

  const login = async (email, password, role) => {
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, role }),
      });
      setToken(data.token);
      setCurrentUser(data.user);
      syncShop(data.shop);
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const signup = async ({ name, email, password, role, shopName, category, state }) => {
    try {
      const data = await apiRequest('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role, shopName, category, state }),
      });
      setToken(data.token);
      setCurrentUser(data.user);
      setUsers((prev) => [...prev.filter((u) => u.id !== data.user.id), data.user]);
      syncShop(data.shop);
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const logout = () => {
    setToken(null);
    setCurrentUser(null);
  };

  const updateUser = async (changes) => {
    const data = await apiRequest('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(changes),
    });
    setCurrentUser(data.user);
    setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
    return data.user;
  };

  const updateShop = async (_sellerId, changes) => {
    const data = await apiRequest('/api/shops/me', {
      method: 'PUT',
      body: JSON.stringify(changes),
    });
    syncShop(data.shop);
    return data.shop;
  };

  const getShop = (sellerId) => shops.find((s) => s.sellerId === sellerId);
  const getUser = (id) => users.find((u) => u.id === id);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        users,
        shops,
        login,
        signup,
        logout,
        updateUser,
        updateShop,
        getShop,
        getUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
