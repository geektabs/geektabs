import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Cloud,
  CloudCheck,
  RefreshCw,
  LogOut,
  Mail,
  Lock,
  User as UserIcon,
  ShieldCheck,
  DownloadCloud,
  UploadCloud,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getAuthStrings, AuthStrings } from '../../data/authTranslations';

interface AuthModalProps {
  language: string;
  isDarkMode: boolean;
}

function formatAuthError(err: unknown, at: AuthStrings): string {
  const msg = err instanceof Error ? err.message : String(err);

  if (msg.includes('auth/popup-closed-by-user') || msg.includes('auth/cancelled-popup-request')) {
    return at.errPopupClosed;
  }
  if (msg.includes('auth/popup-blocked')) {
    return at.errPopupBlocked;
  }
  if (
    msg.includes('auth/invalid-credential') ||
    msg.includes('auth/wrong-password') ||
    msg.includes('auth/user-not-found')
  ) {
    return at.errInvalidCred;
  }
  if (msg.includes('auth/email-already-in-use')) {
    return at.errEmailInUse;
  }
  if (msg.includes('auth/weak-password')) {
    return at.errWeakPassword;
  }
  if (msg.includes('auth/invalid-email')) {
    return at.errInvalidEmail;
  }
  if (msg.includes('auth/too-many-requests')) {
    return at.errTooMany;
  }
  if (msg.includes('auth/operation-not-allowed')) {
    return at.errNotAllowed;
  }
  return msg;
}

export default function AuthModal({ language, isDarkMode }: AuthModalProps) {
  const {
    user,
    syncStatus,
    syncError,
    lastSyncedAt,
    isAuthModalOpen,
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
  } = useAuth();

  const at = getAuthStrings(language);

  const [mode, setMode] = useState<'signin' | 'register' | 'reset'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    setFeedback(null);
  }, [isAuthModalOpen, mode, user?.uid, user?.emailVerified]);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAuthModalOpen, closeAuthModal]);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setFeedback({ type: 'error', text: formatAuthError(err, at) });
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else if (mode === 'register') {
        await registerWithEmail(email, password, displayName);
        setFeedback({ type: 'success', text: at.verifySentNotice });
      } else {
        await sendResetEmail(email);
        setFeedback({ type: 'success', text: at.resetSentNotice });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: formatAuthError(err, at) });
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerify = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const ok = await refreshVerificationStatus();
      if (!ok) {
        setFeedback({ type: 'error', text: at.notVerifiedYet });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: formatAuthError(err, at) });
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerify = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await resendVerificationEmail();
      setFeedback({ type: 'success', text: at.verifySentNotice });
    } catch (err) {
      setFeedback({ type: 'error', text: formatAuthError(err, at) });
    } finally {
      setBusy(false);
    }
  };

  const handleSyncNow = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await syncNow();
      setFeedback({ type: 'success', text: at.backupNowSuccess });
    } catch (err) {
      setFeedback({ type: 'error', text: formatAuthError(err, at) });
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreCloud = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const restored = await restoreFromCloud();
      setFeedback(
        restored
          ? { type: 'success', text: at.restoreSuccess }
          : { type: 'error', text: at.noCloudBackupFound }
      );
    } catch (err) {
      setFeedback({ type: 'error', text: formatAuthError(err, at) });
    } finally {
      setBusy(false);
    }
  };

  const formattedTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : at.neverSynced;

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={user ? at.titleSignedIn : at.titleSignedOut}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`relative z-10 w-full max-w-md rounded-3xl border shadow-2xl p-6 sm:p-7 [text-shadow:none] ${
              isDarkMode
                ? 'bg-slate-900 border-slate-700 text-slate-100 shadow-black/70'
                : 'bg-white border-slate-200 text-slate-900 shadow-slate-900/20'
            }`}
          >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label={at.closeLabel}
              className={`absolute right-4 top-4 p-2 rounded-xl transition-colors cursor-pointer ${
                isDarkMode
                  ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <X size={18} />
            </button>

            {!user ? (
              <>
                <div className="flex flex-col items-center text-center mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#5438dc] to-[#6d4aff] flex items-center justify-center shadow-md mb-3">
                    <Cloud size={22} className="text-white" />
                  </div>
                  <h2 className="text-xl font-bold tracking-tight">
                    {mode === 'reset' ? at.resetTitle : at.titleSignedOut}
                  </h2>
                  <p className={`text-xs leading-relaxed mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {mode === 'reset' ? at.resetDesc : at.subtitleSignedOut}
                  </p>
                </div>

                {mode !== 'reset' && (
                  <>
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={busy}
                      className={`w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border font-semibold text-sm transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60 ${
                        isDarkMode
                          ? 'bg-white text-slate-900 border-white/10 hover:bg-slate-100'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50 shadow-xs'
                      }`}
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                      </svg>
                      <span>{at.continueGoogle}</span>
                    </button>

                    <div className="relative my-4 flex items-center">
                      <div className={`flex-1 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`} />
                      <span className={`px-3 text-[11px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {at.orEmail}
                      </span>
                      <div className={`flex-1 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`} />
                    </div>

                    <div
                      className={`grid grid-cols-2 gap-1 p-1 rounded-xl mb-4 ${
                        isDarkMode ? 'bg-slate-800' : 'bg-slate-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setMode('signin')}
                        className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          mode === 'signin'
                            ? isDarkMode
                              ? 'bg-slate-700 text-white shadow-xs'
                              : 'bg-white text-slate-900 shadow-xs'
                            : isDarkMode
                            ? 'text-slate-400 hover:text-slate-200'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {at.tabSignIn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode('register')}
                        className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          mode === 'register'
                            ? isDarkMode
                              ? 'bg-slate-700 text-white shadow-xs'
                              : 'bg-white text-slate-900 shadow-xs'
                            : isDarkMode
                            ? 'text-slate-400 hover:text-slate-200'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {at.tabRegister}
                      </button>
                    </div>
                  </>
                )}

                <form onSubmit={handleEmailSubmit} className="space-y-3">
                  {mode === 'register' && (
                    <div className="relative">
                      <UserIcon
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder={at.namePlaceholder}
                        maxLength={120}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode
                            ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400'
                            : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                        }`}
                      />
                    </div>
                  )}

                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={at.emailPlaceholder}
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                        isDarkMode
                          ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400'
                          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                      }`}
                    />
                  </div>

                  {mode !== 'reset' && (
                    <div className="relative">
                      <Lock
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={at.passwordPlaceholder}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode
                            ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400'
                            : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                        }`}
                      />
                    </div>
                  )}

                  {mode === 'signin' && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setMode('reset')}
                        className="text-xs font-semibold text-indigo-500 hover:text-indigo-400 cursor-pointer"
                      >
                        {at.forgotPassword}
                      </button>
                    </div>
                  )}

                  {feedback && (
                    <div
                      className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs font-medium ${
                        feedback.type === 'error'
                          ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                          : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                      }`}
                    >
                      {feedback.type === 'error' ? (
                        <AlertCircle size={15} className="shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                      )}
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-all cursor-pointer shadow-sm disabled:opacity-60"
                    style={{ color: '#ffffff' }}
                  >
                    {busy
                      ? '...'
                      : mode === 'signin'
                      ? at.signInBtn
                      : mode === 'register'
                      ? at.registerBtn
                      : at.sendResetBtn}
                  </button>

                  {mode === 'reset' && (
                    <button
                      type="button"
                      onClick={() => setMode('signin')}
                      className={`w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold cursor-pointer ${
                        isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <ArrowLeft size={14} />
                      <span>{at.backToSignIn}</span>
                    </button>
                  )}
                </form>
              </>
            ) : !user.emailVerified ? (
              <div className="text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center mx-auto">
                  <Mail size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-bold">{at.verifyTitle}</h2>
                  <p className="text-xs font-semibold text-indigo-500 mt-1">{user.email}</p>
                  <p className={`text-xs leading-relaxed mt-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {at.verifyDesc}
                  </p>
                </div>

                {feedback && (
                  <div
                    className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-left ${
                      feedback.type === 'error'
                        ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                        : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    }`}
                  >
                    {feedback.type === 'error' ? (
                      <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleRefreshVerify}
                    disabled={busy}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    style={{ color: '#ffffff' }}
                  >
                    <RefreshCw size={14} className={busy ? 'animate-spin' : ''} />
                    <span>{at.verifiedRefreshBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResendVerify}
                    disabled={busy}
                    className={`w-full py-2.5 px-4 rounded-xl border font-semibold text-xs cursor-pointer disabled:opacity-60 ${
                      isDarkMode
                        ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {at.resendVerifyBtn}
                  </button>

                  <button
                    type="button"
                    onClick={() => signOutUser()}
                    className="w-full py-2 text-xs font-semibold text-red-500 hover:text-red-400 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <LogOut size={13} />
                    <span>{at.signOutBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3.5 pr-8">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || user.email || 'Account'}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-2xl object-cover border border-indigo-500/30 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#5438dc] to-[#6d4aff] text-white font-bold text-lg flex items-center justify-center shrink-0">
                      {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="text-base font-bold truncate">
                      {user.displayName || at.titleSignedIn}
                    </h2>
                    <p className={`text-xs truncate ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {user.email}
                    </p>
                  </div>
                </div>

                <div
                  className={`rounded-2xl p-3.5 border ${
                    isDarkMode
                      ? 'bg-slate-800/70 border-slate-700/80'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      {syncStatus === 'syncing' ? (
                        <RefreshCw size={15} className="text-indigo-500 animate-spin" />
                      ) : syncStatus === 'error' ? (
                        <AlertCircle size={15} className="text-amber-500" />
                      ) : (
                        <CloudCheck size={15} className="text-emerald-500" />
                      )}
                      <span className="text-xs font-bold">
                        {syncStatus === 'syncing'
                          ? at.statusSyncing
                          : syncStatus === 'error'
                          ? at.statusError
                          : at.statusSynced}
                      </span>
                    </div>
                    <span className={`text-[11px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {at.lastSyncedLabel}: {formattedTime}
                    </span>
                  </div>
                  <p className={`text-[11px] leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {at.syncedDomains}
                  </p>
                </div>

                <div className="flex items-start gap-2 text-[11px] text-emerald-600 dark:text-emerald-400 px-1">
                  <ShieldCheck size={14} className="shrink-0 mt-0.5" />
                  <span>{at.privacyNote}</span>
                </div>

                {(feedback || syncError) && (
                  <div
                    className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs font-medium ${
                      (feedback?.type === 'error' || (!feedback && syncError))
                        ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                        : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    }`}
                  >
                    {(feedback?.type === 'error' || (!feedback && syncError)) ? (
                      <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                    )}
                    <span className="break-words">{feedback?.text || syncError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleSyncNow}
                    disabled={busy}
                    className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    style={{ color: '#ffffff' }}
                  >
                    <UploadCloud size={14} />
                    <span>{at.backupNowBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRestoreCloud}
                    disabled={busy}
                    className={`py-2.5 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 ${
                      isDarkMode
                        ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                    }`}
                  >
                    <DownloadCloud size={14} />
                    <span>{at.restoreCloudBtn}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => signOutUser()}
                  className={`w-full py-2.5 px-4 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    isDarkMode
                      ? 'border-red-500/30 text-red-400 hover:bg-red-500/10'
                      : 'border-red-200 text-red-600 hover:bg-red-50'
                  }`}
                >
                  <LogOut size={14} />
                  <span>{at.signOutBtn}</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
