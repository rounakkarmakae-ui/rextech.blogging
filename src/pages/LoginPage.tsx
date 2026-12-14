import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Orbit, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MASCOT_LOGO_URL } from '../data/articles';
import { BRAND_INFO } from '../types/blog';
import { ResilientImage } from '../components/ResilientImage';

export function LoginPage() {
  const {
    user,
    profile,
    loading,
    authError,
    clearAuthError,
    loginWithGoogle,
    logout,
    needsProfileCompletion,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: string } | null)?.from || '/dashboard';

  useEffect(() => {
    if (user && !needsProfileCompletion && profile) {
      navigate(fromPath, { replace: true });
    }
  }, [user, needsProfileCompletion, profile, navigate, fromPath]);

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl bg-surface-container border border-outline rounded-sm p-8 md:p-10 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-sm border border-primary/60 bg-surface p-0.5 overflow-hidden">
            <ResilientImage
              src={MASCOT_LOGO_URL}
              alt="REXTECH Mascot"
              className="w-full h-full object-cover rounded-sm"
              fallbackLabel="RX"
            />
          </div>
          <div>
            <span className="font-display text-title-lg text-on-surface block leading-none">
              REXTECH<span className="text-primary">.BLOGGING</span>
            </span>
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              CEO: {BRAND_INFO.ceo}
            </span>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AUTHENTICATION GATE</span>
        </span>

        <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-on-surface uppercase tracking-tight mb-2">
          ENTER THE REXTECH UNIVERSE
        </h1>
        <p className="font-body text-body-lg text-on-surface-variant mb-8">
          Sign in to explore, create, and share your ideas.
        </p>

        {authError && (
          <div className="mb-6 p-3.5 rounded-sm bg-error/15 border border-error/50 text-error font-body text-body-sm flex items-center justify-between gap-3">
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="font-label text-label-sm uppercase underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {user ? (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-sm bg-surface border border-primary/40 flex items-center gap-4">
              <div className="w-12 h-12 rounded-sm overflow-hidden border border-primary shrink-0">
                <ResilientImage
                  src={user.photoURL || MASCOT_LOGO_URL}
                  alt={user.displayName || 'User'}
                  className="w-full h-full object-cover"
                  fallbackLabel="U"
                />
              </div>
              <div className="min-w-0">
                <span className="font-title text-title-lg text-on-surface block truncate">
                  {profile?.fullName || user.displayName}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant block truncate">
                  {user.email}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/dashboard"
                className="flex-1 text-center px-5 py-3 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider"
              >
                Open My Creator Space
              </Link>
              <button
                type="button"
                disabled={loading}
                onClick={logout}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-error hover:text-error font-label text-label-md uppercase tracking-wider cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <button
              type="button"
              disabled={loading}
              onClick={() => loginWithGoogle().catch(() => {})}
              className="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-sm bg-white text-[#050812] font-label text-label-md uppercase tracking-wider hover:bg-white/90 transition-colors cursor-pointer disabled:opacity-60"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{loading ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            <div className="border-t border-outline-variant pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm text-on-surface-variant">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>Verified Google OAuth session with isolated private account records.</span>
              </div>
              <div className="flex items-start gap-2">
                <Orbit className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <span>Publish articles, save drafts, comment, follow creators, and bookmark.</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
