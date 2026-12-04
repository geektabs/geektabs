import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, ShieldAlert, X } from 'lucide-react';
import {
  signInAdminWithGoogle,
  warmAdminPopupResolver,
} from '../../services/adminAuth';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  isDarkMode?: boolean;
}

export default function AdminLoginModal({
  isOpen,
  onClose,
  onSuccess,
  isDarkMode = true,
}: AdminLoginModalProps) {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      warmAdminPopupResolver();
    } else {
      setError(null);
      setIsSigningIn(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleGoogleSignIn = async () => {
    if (isSigningIn) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError('You appear to be offline. Please check your internet connection and try again.');
      return;
    }

    setIsSigningIn(true);
    setError(null);

    try {
      await signInAdminWithGoogle();
      onSuccess();
    } catch (err: any) {
      const code = err?.code || '';
      if (err?.message === 'UNAUTHORIZED_ADMIN_ACCOUNT') {
        setError('Access denied. This account is not authorized to enter the Admin portal.');
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Google sign-in popup was closed before completion.');
      } else if (code === 'auth/popup-blocked') {
        setError('Browser blocked the sign-in popup. Please allow popups for this site and try again.');
      } else if (code === 'auth/network-request-failed') {
        setError(
          'Network error while connecting to Google Sign-In. Please check your internet connection or disable any tracker/ad blocker for Google Auth, then try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized in Firebase Authentication settings yet.');
      } else {
        setError(err?.message || 'Unable to verify Google account. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-login-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`relative z-10 w-full max-w-md rounded-3xl border shadow-2xl p-6 sm:p-8 space-y-5 ${
              isDarkMode
                ? 'bg-[#0f1520] border-white/15 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin login window"
              className={`absolute top-4 right-4 p-2 rounded-xl transition-colors cursor-pointer ${
                isDarkMode
                  ? 'text-slate-400 hover:text-white hover:bg-white/10'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <X size={18} />
            </button>

            <div className="flex items-start gap-3.5 pr-8">
              <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-indigo-500/25">
                <Lock size={20} />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-500">
                  Admin Access
                </p>
                <h2
                  id="admin-login-modal-title"
                  className="text-xl font-black tracking-tight"
                >
                  Sign in to Admin Portal
                </h2>
              </div>
            </div>

            <p
              className={`text-xs sm:text-sm leading-relaxed ${
                isDarkMode ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              This login is for website owner and admins used only.
            </p>

            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3.5 flex items-start gap-2.5 text-xs text-rose-500 dark:text-rose-300"
              >
                <ShieldAlert size={16} className="shrink-0 mt-0.5 text-rose-500" />
                <p className="leading-relaxed font-medium">{error}</p>
              </div>
            )}

            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 transition-all cursor-pointer"
              style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#ffffff"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>{isSigningIn ? 'Opening Google Sign-In...' : 'Continue with Google'}</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
