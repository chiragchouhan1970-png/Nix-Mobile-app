import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  ChevronLeft,
  Sun,
  Moon,
  Wifi,
  Sparkles,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { AvatarStudioConfig, Theme } from '../types';
import {
  isSupabaseConfigured,
  signInWithGoogle,
  signInWithEmail,
  registerWithEmail,
  resendSignupConfirmation,
  requestPasswordRecovery,
} from '../services/supabase';
import { CEASER_LOGIN_GREETINGS } from '../data/ceaserPersonality';
import { AvatarCompanionStage } from '../components/AvatarCompanionStage';
import { useGlobalAvatar } from '../context/AvatarContext';

interface LoginScreenProps {
  theme: Theme;
  onToggleTheme: () => void;
  onContinueAsGuest: () => void;
  onEmailRegistered?: () => void;
  initialNotice?: string | null;
  avatarStudio?: AvatarStudioConfig;
}

type AuthMode = 'welcome' | 'signin' | 'signup' | 'forgot';

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  onToggleTheme,
  onContinueAsGuest,
  onEmailRegistered,
  initialNotice = null,
  avatarStudio: propAvatarStudio,
}) => {
  const { avatarStudio: globalAvatarStudio } = useGlobalAvatar();
  const avatarStudio = propAvatarStudio || globalAvatarStudio;
  const isDark = theme === 'dark';
  const [authMode, setAuthMode] = useState<AuthMode>('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(initialNotice);
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(false);
  const [mascotQuipIndex, setMascotQuipIndex] = useState(0);
  const [showQuip, setShowQuip] = useState(false);

  const handleMascotTap = () => {
    setMascotQuipIndex((prev) => (prev + 1) % CEASER_LOGIN_GREETINGS.length);
    setShowQuip(true);
    setTimeout(() => setShowQuip(false), 2600);
  };

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();

    if (!isSupabaseConfigured) {
      return 'Supabase environment variables are not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.';
    }
    if (msg.includes('invalid login credentials')) {
      return 'Incorrect email or password. If you signed up on CEASER with Google, use Continue with Google or Forgot password.';
    }
    if (msg.includes('email not confirmed')) {
      setNeedsEmailConfirm(true);
      return 'Your email address is not confirmed yet. Check your inbox or click Resend confirmation below.';
    }
    if (msg.includes('user already registered') || code === 'user_already_exists') {
      setAuthMode('signin');
      return 'An account with this email already exists in CEASER. Please sign in instead.';
    }
    if (msg.includes('password') && (msg.includes('6') || msg.includes('weak') || msg.includes('short'))) {
      return 'Please choose a password with at least 6 characters.';
    }
    if (msg.includes('invalid email') || msg.includes('unable to validate email')) {
      return 'Please enter a valid email address.';
    }
    if (msg.includes('rate limit') || code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') {
      return 'Too many requests in a short time. Please wait a moment and try again.';
    }
    if (msg.includes('expired') || msg.includes('invalid token')) {
      return 'Your verification or recovery link has expired. Please request a fresh one.';
    }
    if (msg.includes('provider is not enabled')) {
      return 'Google OAuth provider is not enabled for this domain in Supabase Auth settings.';
    }
    return 'Authentication could not be completed. Please try again.';
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setNeedsEmailConfirm(false);
    setIsLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMessage(mapAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) {
      setErrorMessage('Enter your email address first so we know where to resend the confirmation link.');
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);
    try {
      await resendSignupConfirmation(email);
      setStatusMessage('Confirmation email sent. Check your inbox and spam folder.');
    } catch (err) {
      setErrorMessage(mapAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setNeedsEmailConfirm(false);

    if (authMode === 'forgot') {
      if (!email.trim()) {
        setErrorMessage('Please enter your account email address.');
        return;
      }
      setIsLoading(true);
      try {
        await requestPasswordRecovery(email);
        setStatusMessage('Password reset email sent. Open the link in your inbox to set a new password.');
      } catch (err) {
        setErrorMessage(mapAuthError(err));
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setIsLoading(true);
    try {
      if (authMode === 'signup') {
        const res = await registerWithEmail(email, password, displayName);
        if (res.accountAlreadyExists) {
          setNeedsEmailConfirm(false);
          setStatusMessage(null);
          setErrorMessage(
            'An account with this email already exists in CEASER. Please sign in with your password, Google, or Forgot password.'
          );
          setAuthMode('signin');
        } else if (res.needsEmailConfirmation) {
          setNeedsEmailConfirm(true);
          setStatusMessage('Account created! Please check your email to confirm your address before signing in.');
          setAuthMode('signin');
        } else {
          onEmailRegistered?.();
        }
      } else {
        await signInWithEmail(email, password);
      }
    } catch (err) {
      setErrorMessage(mapAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between relative overflow-hidden select-none">
      {/* Native Mobile Status Bar & Header */}
      <header className="w-full pt-2 px-5 pb-2 shrink-0 z-30">
        <div className="flex items-center justify-between text-xs tracking-tight mb-2">
          <span className={`font-semibold text-[13px] tracking-wide ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            9:41
          </span>
          <div
            className={`h-4 w-24 rounded-full ${
              isDark ? 'bg-black/90 ring-1 ring-white/10' : 'bg-neutral-900/90 ring-1 ring-black/5'
            } shadow-inner flex items-center justify-end px-2 space-x-1`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500/80 animate-pulse" />
            <div className="w-1 h-1 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="flex items-end space-x-0.5 h-2.5">
              <span className={`w-0.5 h-1 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
              <span className={`w-0.5 h-1.5 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
              <span className={`w-0.5 h-2 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
              <span className={`w-0.5 h-2.5 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
            </div>
            <Wifi className={`w-3 h-3 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
            <div
              className={`w-5 h-2.5 rounded-xs border p-0.5 flex items-center relative ${
                isDark ? 'border-white/80' : 'border-neutral-800'
              }`}
            >
              <div className={`h-full rounded-2xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} style={{ width: '92%' }} />
              <span className={`absolute -right-1 top-0.5 w-0.5 h-1 rounded-r-xs ${isDark ? 'bg-white/80' : 'bg-neutral-800'}`} />
            </div>
          </div>
        </div>

        {/* 1. CEASER NIX Branding */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center space-x-2">
            {authMode !== 'welcome' && (
              <button
                onClick={() => {
                  setAuthMode(authMode === 'forgot' ? 'signin' : 'welcome');
                  setErrorMessage(null);
                  setStatusMessage(null);
                  setNeedsEmailConfirm(false);
                }}
                className={`p-1.5 -ml-1.5 rounded-full transition-colors ${
                  isDark ? 'text-white hover:bg-white/10' : 'text-neutral-800 hover:bg-neutral-200/60'
                }`}
                aria-label="Back to welcome"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div className="flex items-center space-x-1.5">
              <h1
                className={`text-[20px] font-bold tracking-[0.22em] uppercase font-['Space_Grotesk'] ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}
              >
                CEASER
              </h1>
              <span className="text-purple-400 text-sm -mt-3.5 font-black drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]">
                ✦
              </span>
              <span
                className={`ml-1 text-[10px] font-mono font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
                  isDark
                    ? 'bg-purple-500/20 border-purple-500/35 text-purple-200'
                    : 'bg-purple-100/90 border-purple-200 text-purple-800 shadow-2xs'
                }`}
              >
                NIX
              </span>
            </div>
          </div>

          <button
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className={`p-2.5 rounded-full transition-all duration-300 ${
              isDark
                ? 'bg-neutral-900/80 text-purple-300 border border-purple-500/30 hover:bg-neutral-800'
                : 'bg-white/90 text-purple-700 border border-purple-200/80 hover:bg-purple-50 shadow-2xs'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-between px-6 pb-5 overflow-y-auto no-scrollbar z-10">
        {/* 2. Large Fully Visible Mascot + 3. Greeting + 4. Short Description */}
        <div className="flex-1 flex flex-col items-center justify-center py-3 relative">
          {showQuip && (
            <div className="absolute top-1 z-30 px-4 py-1.5 rounded-full bg-purple-950/95 border border-purple-400/40 text-white text-[11.5px] font-semibold shadow-xl backdrop-blur-md animate-fade-slide">
              {CEASER_LOGIN_GREETINGS[mascotQuipIndex]}
            </div>
          )}

          <button
            type="button"
            onClick={handleMascotTap}
            className="focus:outline-hidden cursor-pointer active:scale-95 transition-transform"
            aria-label="Interact with CEASER mascot"
          >
            <AvatarCompanionStage
              theme={theme}
              config={avatarStudio}
              size={authMode === 'welcome' ? 'lg' : 'md'}
              animateFloat
              expression={showQuip ? 'happy' : 'idle'}
            />
          </button>

          <div className="text-center mt-3.5 space-y-1">
            <h2
              className={`font-extrabold tracking-tight font-['Space_Grotesk'] ${
                authMode === 'welcome' ? 'text-[30px] leading-tight' : 'text-[24px] leading-tight'
              } ${isDark ? 'text-white' : 'text-neutral-900'}`}
            >
              {authMode === 'signup'
                ? 'Create your account.'
                : authMode === 'signin'
                ? 'Welcome back.'
                : authMode === 'forgot'
                ? 'Reset password.'
                : "Hey, I'm CEASER."}
            </h2>
            <p
              className={`text-[14px] font-medium flex items-center justify-center space-x-1.5 ${
                isDark ? 'text-neutral-300' : 'text-neutral-600'
              }`}
            >
              <span>
                {authMode === 'signup'
                  ? 'Sync preferences across your smart glasses.'
                  : authMode === 'signin'
                  ? 'Missed a few interesting things?'
                  : authMode === 'forgot'
                  ? 'Enter your email for a recovery link.'
                  : 'Your world just got a little smarter.'}
              </span>
              <span className="text-purple-500 dark:text-purple-400 text-xs font-bold">✦</span>
            </p>
          </div>
        </div>

        {/* Status / Logout Notification Banner */}
        {statusMessage && (
          <div
            className={`mb-3 px-4 py-2.5 rounded-2xl border text-xs leading-snug flex items-center justify-between backdrop-blur-md ${
              isDark
                ? 'bg-purple-950/40 border-purple-500/30 text-purple-200'
                : 'bg-white/85 border-purple-200/90 text-purple-950 shadow-sm'
            }`}
          >
            <div className="flex items-center space-x-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
              <span className="truncate">{statusMessage}</span>
            </div>
            {needsEmailConfirm && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={isLoading}
                className="ml-2 text-[11px] font-semibold underline shrink-0 hover:opacity-80 disabled:opacity-50"
              >
                Resend
              </button>
            )}
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div
            className={`mb-3 p-3 rounded-2xl border text-[11.5px] leading-snug flex items-start space-x-2 backdrop-blur-md ${
              isDark
                ? 'bg-red-950/40 border-red-500/30 text-red-200'
                : 'bg-red-50/90 border-red-200 text-red-700 shadow-2xs'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <div className="min-w-0">
              <span>{errorMessage}</span>
              {needsEmailConfirm && !statusMessage && (
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={isLoading}
                  className="block mt-1 text-[11px] font-semibold underline hover:opacity-80 disabled:opacity-50"
                >
                  Resend confirmation email
                </button>
              )}
            </div>
          </div>
        )}

        {/* 5, 6, 7, 8: Consistent Action Stack */}
        {authMode === 'welcome' ? (
          <div className="space-y-3 pt-1 shrink-0">
            {/* 5. Continue with Google */}
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className={`w-full h-12 px-4 rounded-2xl font-semibold text-sm flex items-center justify-center space-x-2.5 transition-all active:scale-[0.98] shadow-sm hover:shadow-md disabled:opacity-60 ${
                isDark
                  ? 'bg-white text-neutral-900 hover:bg-neutral-100'
                  : 'bg-white text-neutral-900 hover:bg-neutral-50 border border-purple-100/60 shadow-[0_4px_16px_rgba(124,58,237,0.08)]'
              }`}
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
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
              <span>{isLoading ? 'Connecting...' : 'Continue with Google'}</span>
            </button>

            {/* 6. Continue with Email */}
            <button
              onClick={() => {
                setErrorMessage(null);
                setStatusMessage(null);
                setAuthMode('signin');
              }}
              disabled={isLoading}
              className="w-full h-12 px-4 rounded-2xl font-semibold text-sm bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white shadow-[0_6px_20px_rgba(124,58,237,0.32)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Continue with Email</span>
            </button>

            {/* 7. Create Account & Sign In (clean non-wrapping alignment) */}
            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <button
                onClick={() => {
                  setErrorMessage(null);
                  setAuthMode('signup');
                }}
                className={`h-11 rounded-xl text-xs font-semibold transition-all active:scale-[0.98] whitespace-nowrap border ${
                  isDark
                    ? 'bg-white/5 text-purple-200 hover:bg-white/10 border-white/10'
                    : 'bg-white/90 text-purple-900 hover:bg-white border-purple-200/90 shadow-2xs'
                }`}
              >
                Create Account
              </button>
              <button
                onClick={() => {
                  setErrorMessage(null);
                  setAuthMode('signin');
                }}
                className={`h-11 rounded-xl text-xs font-semibold transition-all active:scale-[0.98] whitespace-nowrap border ${
                  isDark
                    ? 'bg-white/5 text-neutral-200 hover:bg-white/10 border-white/10'
                    : 'bg-white/90 text-neutral-800 hover:bg-white border-purple-200/90 shadow-2xs'
                }`}
              >
                Sign In
              </button>
            </div>

            {/* 8. Visually Integrated Continue as Guest */}
            <button
              onClick={onContinueAsGuest}
              className={`w-full h-11 rounded-2xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center justify-center space-x-1.5 border ${
                isDark
                  ? 'bg-purple-950/30 border-purple-500/25 text-purple-200 hover:bg-purple-900/40'
                  : 'bg-purple-100/70 border-purple-200 text-purple-900 hover:bg-purple-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-500 shrink-0" />
              <span>Continue as Guest (Demo)</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleEmailSubmit} className="space-y-3 pt-1 shrink-0">
            {authMode === 'signup' && (
              <div
                className={`flex items-center h-12 px-4 rounded-2xl border transition-all backdrop-blur-sm ${
                  isDark
                    ? 'bg-[#150f24]/90 border-purple-500/25 text-white focus-within:border-purple-400'
                    : 'bg-white/80 border-purple-200/90 text-neutral-900 focus-within:border-purple-500 shadow-2xs'
                }`}
              >
                <UserIcon className="w-4 h-4 text-purple-500 mr-3 shrink-0" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name (e.g. Alex Chen)"
                  maxLength={64}
                  className="w-full bg-transparent text-xs sm:text-sm focus:outline-hidden placeholder:text-neutral-400 font-medium"
                />
              </div>
            )}

            <div
              className={`flex items-center h-12 px-4 rounded-2xl border transition-all backdrop-blur-sm ${
                isDark
                  ? 'bg-[#150f24]/90 border-purple-500/25 text-white focus-within:border-purple-400'
                  : 'bg-white/80 border-purple-200/90 text-neutral-900 focus-within:border-purple-500 shadow-2xs'
              }`}
            >
              <Mail className="w-4 h-4 text-purple-500 mr-3 shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full bg-transparent text-xs sm:text-sm focus:outline-hidden placeholder:text-neutral-400 font-medium"
              />
            </div>

            {authMode !== 'forgot' && (
              <div
                className={`flex items-center h-12 px-4 rounded-2xl border transition-all backdrop-blur-sm ${
                  isDark
                    ? 'bg-[#150f24]/90 border-purple-500/25 text-white focus-within:border-purple-400'
                    : 'bg-white/80 border-purple-200/90 text-neutral-900 focus-within:border-purple-500 shadow-2xs'
                }`}
              >
                <Lock className="w-4 h-4 text-purple-500 mr-3 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authMode === 'signup' ? 'Create password (6+ chars)' : 'Password'}
                  required
                  minLength={6}
                  className="w-full bg-transparent text-xs sm:text-sm focus:outline-hidden placeholder:text-neutral-400 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-neutral-400 hover:text-purple-500 ml-1 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            )}

            {authMode === 'signin' && (
              <div className="flex justify-end -mt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setStatusMessage(null);
                    setNeedsEmailConfirm(false);
                    setAuthMode('forgot');
                  }}
                  className="text-[11.5px] font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 px-4 rounded-2xl font-semibold text-sm bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white shadow-[0_6px_20px_rgba(124,58,237,0.32)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 disabled:opacity-60"
            >
              <span>
                {isLoading
                  ? 'One moment...'
                  : authMode === 'signup'
                  ? 'Create Account'
                  : authMode === 'forgot'
                  ? 'Send Recovery Email'
                  : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setStatusMessage(null);
                  setNeedsEmailConfirm(false);
                  setAuthMode(authMode === 'signup' || authMode === 'forgot' ? 'signin' : 'signup');
                }}
                className={`font-semibold ${
                  isDark ? 'text-neutral-300 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {authMode === 'signup' || authMode === 'forgot'
                  ? 'Already have an account? Sign In'
                  : 'New here? Create Account'}
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest}
                className="text-purple-600 dark:text-purple-400 font-semibold hover:underline whitespace-nowrap"
              >
                Guest Demo
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
