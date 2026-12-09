import { useState, useEffect } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export interface UserData {
  uid: string;
  email: string;
  role: 'admin' | 'pending_admin' | 'user';
  firstName?: string;
  lastName?: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeUserDoc: (() => void) | undefined;

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      // Detach a listener left over from a previous account before switching.
      unsubscribeUserDoc?.();
      unsubscribeUserDoc = undefined;
      setUser(currentUser);

      if (!currentUser) {
        setUserData(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      unsubscribeUserDoc = onSnapshot(
        doc(db, 'users', currentUser.uid),
        (docSnap) => {
          if (docSnap.exists()) {
            setUserData({ uid: currentUser.uid, ...docSnap.data() } as UserData);
          } else {
            // Never create or elevate a user document from the client.
            // A missing profile grants no CMS access; an administrator must create it.
            setUserData({
              uid: currentUser.uid,
              email: currentUser.email ?? '',
              role: 'pending_admin',
            });
          }
          setLoading(false);
        },
        (error) => {
          console.error('Error fetching user data:', error);
          setUserData(null);
          setLoading(false);
        }
      );
    });

    return () => {
      unsubscribe();
      unsubscribeUserDoc?.();
    };
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Failed to logout', error);
    }
  };

  return { user, userData, loading, logout };
}
