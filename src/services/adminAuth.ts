import { initializeApp, getApp, getApps } from 'firebase/app';
import {
  browserPopupRedirectResolver,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const ADMIN_APP_NAME = 'geektabs-admin-portal';
const AUTHORIZED_ADMIN_EMAIL = 'thelogysounds@gmail.com';

const adminApp = getApps().some((existing) => existing.name === ADMIN_APP_NAME)
  ? getApp(ADMIN_APP_NAME)
  : initializeApp(firebaseConfig, ADMIN_APP_NAME);

export const adminAuth = getAuth(adminApp);

const adminGoogleProvider = new GoogleAuthProvider();
adminGoogleProvider.setCustomParameters({
  prompt: 'select_account',
});

export function warmAdminPopupResolver(): void {
  if (typeof window === 'undefined') return;
  void getRedirectResult(adminAuth, browserPopupRedirectResolver).catch(() => undefined);
}

warmAdminPopupResolver();

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user) return false;
  const normalizedEmail = (user.email || '').trim().toLowerCase();
  const hasGoogleProvider =
    Array.isArray(user.providerData) &&
    user.providerData.some((provider) => provider?.providerId === 'google.com');
  return normalizedEmail === AUTHORIZED_ADMIN_EMAIL && user.emailVerified === true && hasGoogleProvider;
}

export async function signInAdminWithGoogle(): Promise<User> {
  // Invoke signInWithPopup synchronously in the user click gesture (no awaits beforehand)
  const credential = await signInWithPopup(
    adminAuth,
    adminGoogleProvider,
    browserPopupRedirectResolver
  );
  if (!isAuthorizedAdminUser(credential.user)) {
    await signOut(adminAuth);
    throw new Error('UNAUTHORIZED_ADMIN_ACCOUNT');
  }
  return credential.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(adminAuth);
}
