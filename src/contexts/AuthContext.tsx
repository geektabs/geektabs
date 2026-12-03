import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { GEEKTABS_DATA_CHANGED_EVENT } from '../hooks/useLocalStorage';
import {
  applyCloudBackupToLocal,
  ensureUserProfileDoc,
  fetchCloudBackup,
  getClientInstanceId,
  getLocalMutationTimestamp,
  subscribeToCloudBackup,
  uploadCloudBackup,
} from '../services/cloudSyncService';

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'unverified';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  syncStatus: CloudSyncStatus;
  syncError: string | null;
  lastSyncedAt: number | null;
  hasCloudBackup: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  syncNow: () => Promise<void>;
  restoreFromCloud: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [, setAuthRefreshTick] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [hasCloudBackup, setHasCloudBackup] = useState(false);
  const [reconciledUid, setReconciledUid] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const userRef = useRef<User | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const isBootstrappingRef = useRef(false);
  const bootstrapVersionRef = useRef(0);

  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);

  const clearPendingUpload = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const runInitialReconciliation = useCallback(async (activeUser: User) => {
    if (!activeUser.emailVerified) {
      setReconciledUid(null);
      setSyncStatus('unverified');
      return;
    }

    const runId = ++bootstrapVersionRef.current;
    isBootstrappingRef.current = true;
    setReconciledUid(null);
    setSyncStatus('syncing');
    setSyncError(null);

    try {
      await ensureUserProfileDoc(activeUser);
      if (bootstrapVersionRef.current !== runId) return;

      const cloudBackup = await fetchCloudBackup(activeUser.uid);
      if (bootstrapVersionRef.current !== runId) return;

      const localMutationTs = getLocalMutationTimestamp();

      if (cloudBackup) {
        setHasCloudBackup(true);
        if (cloudBackup.clientUpdatedAt > localMutationTs || localMutationTs === 0) {
          await applyCloudBackupToLocal(cloudBackup);
          if (bootstrapVersionRef.current !== runId) return;
          setLastSyncedAt(cloudBackup.clientUpdatedAt || Date.now());
          setSyncError(null);
          setSyncStatus('synced');
        } else if (localMutationTs > cloudBackup.clientUpdatedAt) {
          const uploadedTs = await uploadCloudBackup(activeUser, localMutationTs);
          if (bootstrapVersionRef.current !== runId) return;
          setLastSyncedAt(uploadedTs);
          setSyncError(null);
          setSyncStatus('synced');
        } else {
          setLastSyncedAt(cloudBackup.clientUpdatedAt || Date.now());
          setSyncError(null);
          setSyncStatus('synced');
        }
      } else {
        const uploadedTs = await uploadCloudBackup(activeUser, localMutationTs || Date.now());
        if (bootstrapVersionRef.current !== runId) return;
        setHasCloudBackup(true);
        setLastSyncedAt(uploadedTs);
        setSyncError(null);
        setSyncStatus('synced');
      }

      if (bootstrapVersionRef.current === runId) {
        setReconciledUid(activeUser.uid);
      }
    } catch (err) {
      if (bootstrapVersionRef.current !== runId) return;
      const msg = err instanceof Error ? err.message : String(err);
      setSyncError(msg);
      setSyncStatus('error');
    } finally {
      if (bootstrapVersionRef.current === runId) {
        isBootstrappingRef.current = false;
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      clearPendingUpload();
      userRef.current = nextUser;
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        bootstrapVersionRef.current++;
        isBootstrappingRef.current = false;
        setReconciledUid(null);
        setSyncStatus('idle');
        setSyncError(null);
        setLastSyncedAt(null);
        setHasCloudBackup(false);
        return;
      }

      if (!nextUser.emailVerified) {
        bootstrapVersionRef.current++;
        isBootstrappingRef.current = false;
        setReconciledUid(null);
        setSyncStatus('unverified');
        setSyncError(null);
        return;
      }

      void runInitialReconciliation(nextUser);
    });

    return () => {
      unsubscribe();
      clearPendingUpload();
    };
  }, [clearPendingUpload, runInitialReconciliation]);

  // Live Firestore cross-device listener when verified, signed in, and profile doc exists
  useEffect(() => {
    if (!user || !user.emailVerified || reconciledUid !== user.uid) return;

    const myInstanceId = getClientInstanceId();
    const unsub = subscribeToCloudBackup(
      user.uid,
      (remoteBackup) => {
        setSyncError(null);
        if (!remoteBackup) {
          setHasCloudBackup(false);
          return;
        }
        setHasCloudBackup(true);
        if (isBootstrappingRef.current) return;
        if (remoteBackup.clientInstanceId === myInstanceId) return;

        const localTs = getLocalMutationTimestamp();
        if (remoteBackup.clientUpdatedAt > localTs) {
          void applyCloudBackupToLocal(remoteBackup).then(() => {
            setLastSyncedAt(remoteBackup.clientUpdatedAt || Date.now());
            setSyncError(null);
            setSyncStatus('synced');
          });
        }
      },
      (err) => {
        setSyncError(err.message);
        setSyncStatus('error');
      }
    );

    return () => unsub();
  }, [user, reconciledUid]);

  // Debounced auto-cloud upload on any local Bookmarks, Calendar, To-Do, Notes, or Settings change
  useEffect(() => {
    const triggerDebouncedSync = () => {
      const activeUser = userRef.current;
      if (!activeUser || !activeUser.emailVerified || isBootstrappingRef.current) return;

      clearPendingUpload();
      setSyncStatus('syncing');

      debounceTimerRef.current = window.setTimeout(async () => {
        debounceTimerRef.current = null;
        const latestUser = userRef.current;
        if (!latestUser || !latestUser.emailVerified) return;
        try {
          const uploadedTs = await uploadCloudBackup(latestUser);
          setHasCloudBackup(true);
          setLastSyncedAt(uploadedTs);
          setSyncError(null);
          setSyncStatus('synced');
          setReconciledUid(latestUser.uid);
        } catch (err) {
          setSyncError(err instanceof Error ? err.message : String(err));
          setSyncStatus('error');
        }
      }, 1400);
    };

    const flushPendingSync = () => {
      if (debounceTimerRef.current === null) return;
      const activeUser = userRef.current;
      if (!activeUser || !activeUser.emailVerified) return;
      clearPendingUpload();
      void uploadCloudBackup(activeUser)
        .then((ts) => {
          setHasCloudBackup(true);
          setLastSyncedAt(ts);
          setSyncError(null);
          setSyncStatus('synced');
        })
        .catch(() => {
          // Best-effort flush on hide/unload
        });
    };

    const onVisChange = () => {
      if (document.visibilityState === 'hidden') flushPendingSync();
    };

    window.addEventListener(GEEKTABS_DATA_CHANGED_EVENT, triggerDebouncedSync);
    window.addEventListener('pagehide', flushPendingSync);
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      window.removeEventListener(GEEKTABS_DATA_CHANGED_EVENT, triggerDebouncedSync);
      window.removeEventListener('pagehide', flushPendingSync);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [clearPendingUpload]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const registerWithEmail = useCallback(
    async (email: string, password: string, displayName?: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (displayName && displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 120) });
      }
      await sendEmailVerification(cred.user);
      userRef.current = cred.user;
      setUser(cred.user);
      setAuthRefreshTick((t) => t + 1);
      setSyncStatus('unverified');
    },
    []
  );

  const sendResetEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Not signed in.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshVerificationStatus = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    userRef.current = refreshed;
    setUser(refreshed);
    setAuthRefreshTick((t) => t + 1);
    if (refreshed && refreshed.emailVerified) {
      await refreshed.getIdToken(true);
      await runInitialReconciliation(refreshed);
      return true;
    }
    return false;
  }, [runInitialReconciliation]);

  const signOutUser = useCallback(async () => {
    clearPendingUpload();
    setReconciledUid(null);
    await signOut(auth);
  }, [clearPendingUpload]);

  const syncNow = useCallback(async () => {
    const activeUser = auth.currentUser;
    if (!activeUser || !activeUser.emailVerified) return;
    clearPendingUpload();
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const uploadedTs = await uploadCloudBackup(activeUser, Date.now());
      setHasCloudBackup(true);
      setLastSyncedAt(uploadedTs);
      setSyncError(null);
      setSyncStatus('synced');
      setReconciledUid(activeUser.uid);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : String(err));
      setSyncStatus('error');
      throw err;
    }
  }, [clearPendingUpload]);

  const restoreFromCloud = useCallback(async () => {
    const activeUser = auth.currentUser;
    if (!activeUser || !activeUser.emailVerified) return false;
    clearPendingUpload();
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      await ensureUserProfileDoc(activeUser);
      const cloudBackup = await fetchCloudBackup(activeUser.uid);
      if (!cloudBackup) {
        setHasCloudBackup(false);
        setSyncError(null);
        setSyncStatus('synced');
        setReconciledUid(activeUser.uid);
        return false;
      }
      await applyCloudBackupToLocal(cloudBackup);
      setHasCloudBackup(true);
      setLastSyncedAt(cloudBackup.clientUpdatedAt || Date.now());
      setSyncError(null);
      setSyncStatus('synced');
      setReconciledUid(activeUser.uid);
      return true;
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : String(err));
      setSyncStatus('error');
      throw err;
    }
  }, [clearPendingUpload]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        syncStatus,
        syncError,
        lastSyncedAt,
        hasCloudBackup,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        sendResetEmail,
        resendVerificationEmail,
        refreshVerificationStatus,
        signOutUser,
        syncNow,
        restoreFromCloud,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
