// AuthContext.jsx
// Keeps track of who is logged in (Firebase user) and which shop they own.
// Any component can read it with: const { user, shop } = useAuth();

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../services/firebase.js';
import { getMyShop } from '../services/api.js';

const AuthContext = createContext(null);

// Wraps the whole app and provides { user, shop, loading, setShop, logout }
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase user, or null when logged out
  const [shop, setShopState] = useState(null); // the user's shop, or null if not created yet
  const [loading, setLoading] = useState(true); // true until we know if someone is logged in

  // Counts shop requests, so an old (slow) answer never overwrites a newer one
  const shopRequestNumber = useRef(0);

  // Save a shop directly (used right after the shop is created on sign up)
  function setShop(newShop) {
    shopRequestNumber.current += 1;
    setShopState(newShop);
  }

  // Listen to Firebase: runs on page load, on login and on logout
  useEffect(() => {
    const stopListening = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      // Logged out → no shop
      if (!firebaseUser) {
        setShop(null);
        setLoading(false);
        return;
      }

      // Logged in → load the shop of this user from our API
      // (loading stays true meanwhile, so pages do not redirect too early)
      setLoading(true);
      shopRequestNumber.current += 1;
      const thisRequest = shopRequestNumber.current;
      try {
        const myShop = await getMyShop();
        if (thisRequest === shopRequestNumber.current) setShopState(myShop);
      } catch (error) {
        // 403 = account without a shop yet (the sign up page will ask for it)
        if (thisRequest === shopRequestNumber.current) setShopState(null);
        if (error.status !== 403) console.error(error);
      }
      setLoading(false);
    });

    return stopListening;
  }, []);

  // Log out of Firebase (the listener above then clears user and shop)
  function logout() {
    return signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, shop, loading, setShop, logout }}>{children}</AuthContext.Provider>
  );
}

// Small helper so components can write useAuth() instead of useContext(AuthContext)
export function useAuth() {
  return useContext(AuthContext);
}
