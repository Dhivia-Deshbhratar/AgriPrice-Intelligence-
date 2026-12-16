import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Sprout,
  UserPlus,
} from 'lucide-react';
import type { FarmingCategory } from '../data/agriData';

export type AuthTab = 'register' | 'login';

interface AuthEntryPageProps {
  activeTab: AuthTab;
  initialRegisterContact?: string;
  initialLoginContact?: string;
  loginBanner?: string | null;
  onSelectTab: (tab: AuthTab, prefillContact?: string) => void;
  onRegistered: (contact: string, message: string) => void;
  onPasswordLogin: (contact: string, password: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
}

const FARMING_CATEGORIES: { value: FarmingCategory; hint: string }[] = [
  { value: 'Field Crops', hint: 'Paddy, Cotton, Maize, Chillies, Turmeric' },
  { value: 'Vegetables', hint: 'Tomato, Onion, Potato, Brinjal, Okra' },
  { value: 'Fruits', hint: 'Banana, Mango, Pomegranate, Sweet Lime, Papaya' },
  { value: 'Mixed', hint: 'Multiple crop types across seasons' },
];

export function AuthEntryPage({
  activeTab,
  initialRegisterContact = '',
  initialLoginContact = '',
  loginBanner = null,
  onSelectTab,
  onRegistered,
  onPasswordLogin,
  onGoogleLogin,
}: AuthEntryPageProps) {
  // Registration state
  const [fullName, setFullName] = useState('');
  const [regContact, setRegContact] = useState(initialRegisterContact);
  const [farmingCategory, setFarmingCategory] = useState<FarmingCategory>('Field Crops');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSubmitting, setRegSubmitting] = useState(false);

  // Login state
  const [loginContact, setLoginContact] = useState(initialLoginContact);
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [unregisteredContact, setUnregisteredContact] = useState<string | null>(null);
  const [redirectCountdown, setRedirectCountdown] = useState<number | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const onSelectTabRef = useRef(onSelectTab);
  useEffect(() => {
    onSelectTabRef.current = onSelectTab;
  }, [onSelectTab]);

  useEffect(() => {
    if (initialRegisterContact) {
      setRegContact(initialRegisterContact);
    }
  }, [initialRegisterContact]);

  useEffect(() => {
    if (initialLoginContact) {
      setLoginContact(initialLoginContact);
    }
  }, [initialLoginContact]);

  useEffect(() => {
    if (activeTab === 'register') {
      setUnregisteredContact(null);
      setLoginError(null);
    } else {
      setRegError(null);
    }
  }, [activeTab]);

  // Auto-switch to New Farmer Registration after 2 seconds when an unregistered user attempts login
  useEffect(() => {
    if (!unregisteredContact || activeTab !== 'login') {
      setRedirectCountdown(null);
      return;
    }

    setRedirectCountdown(2);
    const tickTimer = setTimeout(() => {
      setRedirectCountdown(1);
    }, 1000);
    const redirectTimer = setTimeout(() => {
      onSelectTabRef.current('register', unregisteredContact);
    }, 2000);

    return () => {
      clearTimeout(tickTimer);
      clearTimeout(redirectTimer);
    };
  }, [unregisteredContact, activeTab]);

  const passwordChecks = [
    { id: 'len', label: '8+ characters', met: regPassword.length >= 8 },
    { id: 'upper', label: '1 uppercase (A–Z)', met: /[A-Z]/.test(regPassword) },
    { id: 'lower', label: '1 lowercase (a–z)', met: /[a-z]/.test(regPassword) },
    { id: 'num', label: '1 number (0–9)', met: /[0-9]/.test(regPassword) },
    { id: 'spec', label: '1 special (!@#$...)', met: /[^A-Za-z0-9]/.test(regPassword) },
  ];

  const allPasswordRulesMet = passwordChecks.every((rule) => rule.met);
  const passwordsMatch = confirmPassword.length > 0 && regPassword === confirmPassword;

  async function handleRegisterSubmit(e: FormEvent) {
    e.preventDefault();
    setRegError(null);

    if (fullName.trim().length < 2) {
      setRegError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (regContact.trim().length < 5) {
      setRegError('Please enter a valid mobile number or email address.');
      return;
    }
    if (!allPasswordRulesMet) {
      setRegError(
        'Password must be at least 8 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character.'
      );
      return;
    }
    if (regPassword !== confirmPassword) {
      setRegError('Confirm Password does not match Password.');
      return;
    }

    setRegSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'AgriPriceClient',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          contact: regContact.trim(),
          password: regPassword,
          confirmPassword,
          farmingCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || 'Could not complete registration. Please check your entries.');
        return;
      }
      const savedContact = regContact.trim();
      setRegPassword('');
      setConfirmPassword('');
      setLoginPassword('');
      onRegistered(
        savedContact,
        data.message || 'Registration successful! Please sign in to continue.'
      );
    } catch {
      setRegError('Network error while creating account. Please try again.');
    } finally {
      setRegSubmitting(false);
    }
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setUnregisteredContact(null);

    if (!loginContact.trim() || !loginPassword) {
      setLoginError('Please enter your registered mobile number/email and password.');
      return;
    }

    setLoginLoading(true);
    try {
      await onPasswordLogin(loginContact.trim(), loginPassword);
    } catch (err) {
      const typedErr = err as Error & { code?: string };
      if (typedErr?.code === 'ACCOUNT_NOT_FOUND') {
        setLoginError(
          typedErr.message || 'Account not found. Please register first before signing in.'
        );
        setUnregisteredContact(loginContact.trim());
      } else {
        setLoginError(
          err instanceof Error ? err.message : 'Incorrect password. Please try again.'
        );
      }
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleGoogleClick() {
    setLoginError(null);
    setUnregisteredContact(null);
    setGoogleLoading(true);
    try {
      await onGoogleLogin();
    } catch (err) {
      setLoginError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or could not be completed.'
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex flex-col">
      {/* Minimal Header */}
      <header className="border-b border-[#E2E6DF] bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-14 flex items-center">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#15613B] text-white">
              <Sprout className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#142119]">
              AgriPrice Intelligence
            </span>
          </div>
        </div>
      </header>

      {/* Clean Centered Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <section className="w-full max-w-[540px] rounded-xl border border-[#E2E6DF] bg-white p-5 sm:p-6">
          {/* Two Tabs Only */}
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F2F5F0] border border-[#DCE3DA] mb-5"
            role="tablist"
            aria-label="Account authentication options"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              onClick={() => onSelectTab('register')}
              className={`py-2 px-3 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap min-h-[38px] ${
                activeTab === 'register'
                  ? 'bg-white text-[#142119] shadow-xs'
                  : 'text-[#4E5D52] hover:text-[#142119]'
              }`}
            >
              New Farmer Registration
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => onSelectTab('login')}
              className={`py-2 px-3 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap min-h-[38px] ${
                activeTab === 'login'
                  ? 'bg-white text-[#142119] shadow-xs'
                  : 'text-[#4E5D52] hover:text-[#142119]'
              }`}
            >
              Sign In to Your Account
            </button>
          </div>

          {activeTab === 'register' ? (
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#142119] mb-4">
                New Farmer Registration
              </h1>

              {regError && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-800"
                >
                  {regError}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="reg-fullname"
                      className="block text-xs font-semibold text-[#142119] mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="reg-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Srinivas Rao"
                      className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3 py-2 text-sm text-[#142119] placeholder:text-[#7D8C81] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[42px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-contact"
                      className="block text-xs font-semibold text-[#142119] mb-1"
                    >
                      Mobile Number or Email
                    </label>
                    <input
                      id="reg-contact"
                      type="text"
                      required
                      value={regContact}
                      onChange={(e) => setRegContact(e.target.value)}
                      placeholder="e.g., 9848012345"
                      className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3 py-2 text-sm text-[#142119] placeholder:text-[#7D8C81] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[42px]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-category"
                    className="block text-xs font-semibold text-[#142119] mb-1"
                  >
                    Primary Farming Category
                  </label>
                  <select
                    id="reg-category"
                    value={farmingCategory}
                    onChange={(e) => setFarmingCategory(e.target.value as FarmingCategory)}
                    className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3 py-2 text-sm text-[#142119] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[42px]"
                  >
                    {FARMING_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.value} — {c.hint}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-semibold text-[#142119] mb-1"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Create strong password"
                        className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3 py-2 pr-9 text-sm text-[#142119] placeholder:text-[#7D8C81] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[42px]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((v) => !v)}
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#5D6E62] hover:text-[#142119]"
                      >
                        {showRegPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-confirm-password"
                      className="block text-xs font-semibold text-[#142119] mb-1"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="reg-confirm-password"
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3 py-2 text-sm text-[#142119] placeholder:text-[#7D8C81] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[42px]"
                    />
                    {confirmPassword.length > 0 && (
                      <p
                        className={`mt-1 text-[11px] font-medium ${
                          passwordsMatch ? 'text-[#15613B]' : 'text-red-700'
                        }`}
                      >
                        {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Compact Password Rules Checklist */}
                <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5 pt-2 border-t border-[#ECEFE9] text-[11px]">
                  {passwordChecks.map((rule) => (
                    <li
                      key={rule.id}
                      className={`flex items-center gap-1.5 ${
                        rule.met ? 'text-[#15613B] font-semibold' : 'text-[#5D6E62]'
                      }`}
                    >
                      {rule.met ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 text-[#15613B] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-[#9AA89D] shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">{rule.label}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#15613B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#114F30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15613B] focus-visible:ring-offset-2 disabled:opacity-60 transition-colors min-h-[44px]"
                >
                  <span>
                    {regSubmitting ? 'Completing Registration...' : 'Complete Registration'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          ) : (
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#142119] mb-4">
                Sign In to Your Account
              </h1>

              {loginBanner && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-emerald-900"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#15613B] shrink-0 mt-0.5" />
                  <span>{loginBanner}</span>
                </div>
              )}

              {loginError && (
                <div
                  role="alert"
                  className={`mb-4 rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm space-y-2 ${
                    unregisteredContact
                      ? 'border-amber-300 bg-amber-50 text-amber-950'
                      : 'border-red-200 bg-red-50 text-red-800'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        unregisteredContact ? 'text-amber-700' : 'text-red-700'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{loginError}</span>
                  </div>

                  {unregisteredContact && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-amber-200">
                      <span className="text-xs text-amber-900">
                        Switching to Registration
                        {redirectCountdown ? ` in ${redirectCountdown}s...` : '...'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectTab('register', unregisteredContact)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#15613B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#114F30] transition-colors min-h-[32px]"
                      >
                        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Register Now</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3.5" noValidate>
                <div>
                  <label
                    htmlFor="login-contact"
                    className="block text-xs font-semibold text-[#142119] mb-1"
                  >
                    Mobile Number or Email
                  </label>
                  <input
                    id="login-contact"
                    type="text"
                    required
                    value={loginContact}
                    onChange={(e) => {
                      setLoginContact(e.target.value);
                      if (unregisteredContact) setUnregisteredContact(null);
                    }}
                    placeholder="Enter registered mobile or email"
                    className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3 py-2 text-sm text-[#142119] placeholder:text-[#7D8C81] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[42px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#142119] mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-[#CFD8CE] bg-white px-3 py-2 pr-9 text-sm text-[#142119] placeholder:text-[#7D8C81] focus:border-[#15613B] focus:outline-none focus:ring-2 focus:ring-[#15613B]/20 min-h-[42px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((v) => !v)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#5D6E62] hover:text-[#142119]"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#15613B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#114F30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15613B] transition-colors min-h-[44px] disabled:opacity-60"
                >
                  <span>
                    {loginLoading ? 'Verifying Account...' : 'Sign In to Your Account'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E2E6DF]" />
                <span className="text-xs font-medium text-[#5D6E62]">or</span>
                <div className="h-px flex-1 bg-[#E2E6DF]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={googleLoading}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-lg border border-[#CFD8CE] bg-white px-5 py-2.5 text-sm font-semibold text-[#142119] hover:bg-[#F7F8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15613B] transition-colors min-h-[44px] disabled:opacity-60"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>{googleLoading ? 'Connecting Google...' : 'Sign in with Google'}</span>
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
