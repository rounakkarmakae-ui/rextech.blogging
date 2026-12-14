import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  testFirestoreConnection,
} from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  BRAND_INFO,
  ProfessionStatus,
  PublicProfile,
  UserAccount,
} from '../types/blog';

export interface ProfileFormValues {
  fullName: string;
  photoURL: string;
  age: number;
  educationalStream: string;
  professionStatus: ProfessionStatus;
  areaOfInterest: string;
  bio: string;
}

interface AuthContextValue {
  authReady: boolean;
  loading: boolean;
  user: User | null;
  userAccount: UserAccount | null;
  profile: PublicProfile | null;
  needsProfileCompletion: boolean;
  isAdmin: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (values: ProfileFormValues) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [needsProfileCompletion, setNeedsProfileCompletion] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserRecords = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const userRef = doc(db, 'users', uid);
    const profileRef = doc(db, 'public_profiles', uid);
    const adminRef = doc(db, 'admins', uid);

    try {
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        const newUserPayload = {
          uid,
          email: (firebaseUser.email || '').slice(0, 160),
          displayName: (firebaseUser.displayName || 'REXTECH Creator').slice(0, 100),
          photoURL: (firebaseUser.photoURL || '').slice(0, 1000),
          role: 'user' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newUserPayload);
        setUserAccount(newUserPayload);
      } else {
        setUserAccount(userSnap.data() as UserAccount);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }

    try {
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        setProfile(profileSnap.data() as PublicProfile);
        setNeedsProfileCompletion(false);
      } else {
        setProfile(null);
        setNeedsProfileCompletion(true);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `public_profiles/${uid}`);
    }

    // Secure admin check via verified email or /admins/{uid} document
    let adminStatus =
      firebaseUser.emailVerified &&
      firebaseUser.email === BRAND_INFO.adminEmail;
    if (!adminStatus) {
      try {
        const adminSnap = await getDoc(adminRef);
        adminStatus = adminSnap.exists();
      } catch {
        adminStatus = false;
      }
    }
    setIsAdmin(adminStatus);
  }, []);

  useEffect(() => {
    testFirestoreConnection();

    getRedirectResult(auth).catch((err) => {
      if (err instanceof Error) {
        setAuthError(err.message.replace('Firebase: ', ''));
      }
    });

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await loadUserRecords(firebaseUser);
        } catch (err) {
          setAuthError(
            err instanceof Error ? err.message : 'Unable to load account records.',
          );
        }
      } else {
        setUserAccount(null);
        setProfile(null);
        setNeedsProfileCompletion(false);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [loadUserRecords]);

  const loginWithGoogle = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      const message =
        err instanceof Error
          ? err.message.replace('Firebase: ', '')
          : 'Google sign-in failed. Please try again.';
      setAuthError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-out failed.');
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async (values: ProfileFormValues) => {
    if (!user) throw new Error('Must be signed in to update profile.');
    const uid = user.uid;
    const profileRef = doc(db, 'public_profiles', uid);
    const cleanPayload = {
      uid,
      fullName: values.fullName.trim().slice(0, 100),
      photoURL: (values.photoURL || user.photoURL || '').trim().slice(0, 1000),
      age: Math.min(120, Math.max(13, Math.round(Number(values.age) || 18))),
      educationalStream: values.educationalStream.trim().slice(0, 120),
      professionStatus: values.professionStatus,
      areaOfInterest: values.areaOfInterest.trim().slice(0, 140),
      bio: values.bio.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    };

    try {
      const existingSnap = await getDoc(profileRef);
      if (existingSnap.exists()) {
        await updateDoc(profileRef, cleanPayload);
      } else {
        await setDoc(profileRef, {
          ...cleanPayload,
          createdAt: serverTimestamp(),
        });
      }
      const refreshed = await getDoc(profileRef);
      if (refreshed.exists()) {
        setProfile(refreshed.data() as PublicProfile);
      }
      setNeedsProfileCompletion(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `public_profiles/${uid}`);
    }
  };

  const refreshProfile = async () => {
    if (!user) return;
    await loadUserRecords(user);
  };

  return (
    <AuthContext.Provider
      value={{
        authReady,
        loading,
        user,
        userAccount,
        profile,
        needsProfileCompletion,
        isAdmin,
        authError,
        clearAuthError: () => setAuthError(null),
        loginWithGoogle,
        logout,
        saveProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
