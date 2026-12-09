import React, { useEffect, useState } from 'react';
import { X, User, Mail, LogOut, Sparkles, Check, Cloud, ShieldCheck } from 'lucide-react';
import { useSessionStore } from '../../game/useSessionStore';
import {
  BALL_COLOR_PRESETS,
  sendMagicLink,
  signInWithGoogle,
  signInWithPassword,
  signUpWithPassword,
} from '../../services/authService';
import { isSupabaseConfigured } from '../../services/supabaseClient';

export const AuthModal: React.FC = () => {
  const activeModal = useSessionStore((s) => s.activeModal);
  const setActiveModal = useSessionStore((s) => s.setActiveModal);
  const profile = useSessionStore((s) => s.profile);
  const updateProfile = useSessionStore((s) => s.updateProfile);
  const refreshProfile = useSessionStore((s) => s.refreshProfile);
  const signOut = useSessionStore((s) => s.signOut);

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [ballColor, setBallColor] = useState(profile.ballColor);
  const [savedNotice, setSavedNotice] = useState(false);

  // Cloud auth form state
  const [authTab, setAuthTab] = useState<'signin' | 'signup' | 'magic'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setBallColor(profile.ballColor);
  }, [profile.displayName, profile.ballColor, activeModal]);

  if (activeModal !== 'auth') return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    const res = await updateProfile(displayName, ballColor);
    setBusy(false);
    if (res.error) {
      setStatusMsg({ kind: 'error', text: res.error });
    } else {
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1800);
    }
  };

  const handleCloudAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);

    if (authTab === 'magic') {
      const res = await sendMagicLink(email);
      setBusy(false);
      if (res.error) setStatusMsg({ kind: 'error', text: res.error });
      else setStatusMsg({ kind: 'ok', text: 'Magic sign-in link sent! Check your email inbox.' });
      return;
    }

    if (authTab === 'signup') {
      const res = await signUpWithPassword(email, password, displayName);
      setBusy(false);
      if (res.error) {
        setStatusMsg({ kind: 'error', text: res.error });
      } else if (res.needsConfirmation) {
        setStatusMsg({ kind: 'ok', text: 'Account created! Check your email to confirm sign-in.' });
      } else {
        await refreshProfile();
        setStatusMsg({ kind: 'ok', text: 'Welcome to the house! Account signed in.' });
      }
      return;
    }

    const res = await signInWithPassword(email, password);
    setBusy(false);
    if (res.error) {
      setStatusMsg({ kind: 'error', text: res.error });
    } else {
      await refreshProfile();
      setStatusMsg({ kind: 'ok', text: 'Signed in! Your scores & receipts now sync to the cloud.' });
    }
  };

  const handleGoogle = async () => {
    setBusy(true);
    const res = await signInWithGoogle();
    setBusy(false);
    if (res.error) setStatusMsg({ kind: 'error', text: res.error });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950/70 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full border-2 border-white/60 shadow-inner"
              style={{ backgroundColor: ballColor }}
            />
            <div>
              <h2 className="font-display text-xl font-bold text-white leading-tight">
                Golfer Profile &amp; Sign-In
              </h2>
              <div className="text-[11px] text-slate-400">
                {profile.isGuest ? 'Guest Profile (Instant Play)' : `Signed in as ${profile.email}`}
              </div>
            </div>
          </div>
          <button
            onClick={() => setActiveModal('none')}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Quick Stats Strip */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-slate-950/60 border border-white/10 p-3 text-center">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Rounds</div>
              <div className="font-display text-xl font-bold text-white mt-0.5">{profile.roundsPlayed}</div>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-white/10 p-3 text-center">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Best 3-Hole</div>
              <div className="font-display text-xl font-bold text-emerald-300 mt-0.5">
                {profile.bestScore !== null ? profile.bestScore : '—'}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-white/10 p-3 text-center">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Max Bill</div>
              <div className="font-mono text-lg font-extrabold text-rose-400 mt-0.5">
                ${profile.highestRepairBill.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Profile Customization Form */}
          <form onSubmit={handleSaveProfile} className="space-y-3 bg-slate-950/50 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-sky-400" />
                Display Name &amp; Ball Color
              </label>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                  <Check className="w-3.5 h-3.5" /> Saved!
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={28}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your golfer tag..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition cursor-pointer"
              >
                Save
              </button>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {BALL_COLOR_PRESETS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setBallColor(c.hex)}
                  title={c.name}
                  className={`w-8 h-8 rounded-full border-2 transition cursor-pointer ${
                    ballColor === c.hex
                      ? 'border-white scale-110 shadow-[0_0_12px_rgba(255,255,255,0.6)]'
                      : 'border-white/20 opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </form>

          {/* Cloud Auth Section */}
          {!profile.isGuest ? (
            <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-400/30 rounded-2xl p-4">
              <div className="flex items-center gap-2.5 text-emerald-200 text-sm font-semibold">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Cloud sync active — scores &amp; receipts saved to Supabase!
              </div>
              <button
                onClick={signOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 text-xs font-bold text-white transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : isSupabaseConfigured ? (
            <div className="bg-slate-950/50 border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5" />
                  Cloud Account Sign-In
                </span>
                <div className="flex gap-1 bg-slate-900 p-1 rounded-lg text-[11px] font-bold">
                  {(['signin', 'signup', 'magic'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setAuthTab(t);
                        setStatusMsg(null);
                      }}
                      className={`px-2 py-1 rounded-md transition cursor-pointer ${
                        authTab === t ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {t === 'signin' ? 'Sign In' : t === 'signup' ? 'Sign Up' : 'Magic Link'}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleCloudAuth} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm text-white focus:outline-none focus:border-sky-400"
                />
                {authTab !== 'magic' && (
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 chars)"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm text-white focus:outline-none focus:border-sky-400"
                  />
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  {authTab === 'signin'
                    ? 'Sign In with Email'
                    : authTab === 'signup'
                    ? 'Create Cloud Account'
                    : 'Send Magic Sign-In Link'}
                </button>
              </form>

              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/15 transition cursor-pointer"
              >
                Continue with Google
              </button>

              {statusMsg && (
                <div
                  className={`text-xs font-semibold px-3 py-2 rounded-xl ${
                    statusMsg.kind === 'error'
                      ? 'bg-rose-500/20 border border-rose-400/40 text-rose-200'
                      : 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-amber-500/10 border border-amber-400/30 rounded-2xl p-4 text-xs text-amber-100/90 space-y-1.5">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Guest Mode Active · Ready for Supabase Cloud Upgrade
              </div>
              <p className="text-slate-300 leading-relaxed">
                Your name, ball color, local leaderboard, and saved receipts work right now. To enable
                cross-device Email/Google Sign-In, global Postgres leaderboards, and cross-device
                multiplayer on Vercel, add{' '}
                <code className="px-1 py-0.5 rounded bg-black/40 text-amber-200">VITE_SUPABASE_URL</code>{' '}
                and{' '}
                <code className="px-1 py-0.5 rounded bg-black/40 text-amber-200">
                  VITE_SUPABASE_PUBLISHABLE_KEY
                </code>{' '}
                in Vercel Environment Variables and run{' '}
                <code className="px-1 py-0.5 rounded bg-black/40 text-sky-200">
                  supabase/migrations/20261208000000_init_dont_tell_mom_golf.sql
                </code>
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
