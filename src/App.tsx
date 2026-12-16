import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { FarmingCategory, ProduceCategory } from './data/agriData';
import {
  auth,
  loadFirebaseFarmerSession,
  saveFirebaseFarmerLocation,
  signInWithGoogleFarmer,
  signOutFirebaseFarmer,
  testFirestoreConnection,
} from './lib/firebase';
import { AuthEntryPage } from './components/AuthEntryPage';
import {
  LocationSetupPage,
  type FarmerLocationSelection,
} from './components/LocationSetupPage';
import { DashboardPage } from './components/DashboardPage';

type AppRoute = '/register' | '/login' | '/location-setup' | '/dashboard';

interface FarmerSession {
  uid: string;
  fullName: string;
  contact: string;
  farmingCategory: FarmingCategory;
  authMode: 'server' | 'firebase';
  bearerToken?: string;
  savedLocation: {
    region: string;
    district: string;
    place: string;
    selectedMandiIds?: string[];
  } | null;
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected application error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AgriPrice ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F8F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-red-200 bg-white p-6 space-y-3">
            <h1 className="font-display text-xl font-bold text-[#142119]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#4E5D52]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/register')}
              className="rounded-lg bg-[#15613B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#114F30]"
            >
              Return to Start
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function normalizePath(pathname: string): AppRoute {
  if (pathname === '/login') return '/login';
  if (pathname === '/location-setup') return '/location-setup';
  if (pathname === '/dashboard') return '/dashboard';
  return '/register';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname)
  );
  const [session, setSession] = useState<FarmerSession | null>(null);
  const [booting, setBooting] = useState<boolean>(true);
  const [loginPrefillContact, setLoginPrefillContact] = useState<string>('');
  const [registerPrefillContact, setRegisterPrefillContact] = useState<string>('');
  const [loginBanner, setLoginBanner] = useState<string | null>(null);
  const [dashboardCategory, setDashboardCategory] = useState<'All' | ProduceCategory>('All');

  function navigate(nextRoute: AppRoute, replace = false) {
    if (replace) {
      window.history.replaceState({}, '', nextRoute);
    } else if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Boot: verify Firestore connection and restore active server or Firebase session
  useEffect(() => {
    let active = true;
    testFirestoreConnection();

    async function restoreSession() {
      try {
        const res = await fetch('/api/auth/me', {
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          if (active && data.user) {
            const restored: FarmerSession = {
              uid: data.user.uid,
              fullName: data.user.fullName,
              contact: data.user.contact,
              farmingCategory: data.user.farmingCategory,
              authMode: 'server',
              savedLocation: data.user.savedLocation || null,
            };
            setSession(restored);
            const currentPath = normalizePath(window.location.pathname);
            if (currentPath === '/register' || currentPath === '/login') {
              navigate(restored.savedLocation ? '/dashboard' : '/location-setup', true);
            }
            setBooting(false);
            return;
          }
        }
      } catch {
        // Ignore network failure during initial session probe
      }

      // Check Firebase auth state if no server session
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!active) return;
        if (fbUser) {
          try {
            const { profile, savedLocation } = await loadFirebaseFarmerSession(fbUser.uid);
            if (!active) return;
            const restored: FarmerSession = {
              uid: fbUser.uid,
              fullName: profile?.fullName || fbUser.displayName || 'Farmer',
              contact: profile?.contact || fbUser.email || '',
              farmingCategory: profile?.farmingCategory || 'Mixed',
              authMode: 'firebase',
              savedLocation,
            };
            setSession(restored);
            const currentPath = normalizePath(window.location.pathname);
            if (currentPath === '/register' || currentPath === '/login') {
              navigate(savedLocation ? '/dashboard' : '/location-setup', true);
            }
          } catch {
            // Fall through to unauthenticated state
          }
        }
        if (active) setBooting(false);
      });

      return () => unsub();
    }

    let cleanupAuth: (() => void) | undefined;
    restoreSession().then((fn) => {
      if (typeof fn === 'function') cleanupAuth = fn;
    });

    return () => {
      active = false;
      cleanupAuth?.();
    };
  }, []);

  // Route guard when session changes
  useEffect(() => {
    if (booting) return;
    if (!session && (route === '/location-setup' || route === '/dashboard')) {
      navigate('/login', true);
    } else if (session && route === '/dashboard' && !session.savedLocation) {
      navigate('/location-setup', true);
    }
  }, [booting, session, route]);

  async function handlePasswordLogin(contact: string, password: string) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'AgriPriceClient',
      },
      body: JSON.stringify({ contact, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.error || 'Invalid credentials.') as Error & { code?: string };
      err.code = data.code;
      throw err;
    }
    const nextSession: FarmerSession = {
      uid: data.user.uid,
      fullName: data.user.fullName,
      contact: data.user.contact,
      farmingCategory: data.user.farmingCategory,
      authMode: 'server',
      bearerToken: data.token,
      savedLocation: data.user.savedLocation || null,
    };
    setLoginBanner(null);
    setSession(nextSession);
    navigate('/location-setup');
  }

  async function handleGoogleLogin() {
    const { profile, savedLocation } = await signInWithGoogleFarmer();
    const nextSession: FarmerSession = {
      uid: profile.uid,
      fullName: profile.fullName,
      contact: profile.contact,
      farmingCategory: profile.farmingCategory,
      authMode: 'firebase',
      savedLocation,
    };
    setLoginBanner(null);
    setSession(nextSession);
    navigate('/location-setup');
  }

  async function handleProceedToDashboard(selection: FarmerLocationSelection) {
    if (!session) {
      navigate('/login');
      return;
    }

    const nextLoc = {
      region: selection.region,
      district: selection.district,
      place: selection.place,
      selectedMandiIds: selection.selectedMandiIds,
    };

    if (session.authMode === 'firebase') {
      await saveFirebaseFarmerLocation(session.uid, nextLoc);
    } else {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'AgriPriceClient',
      };
      if (session.bearerToken) {
        headers.Authorization = `Bearer ${session.bearerToken}`;
      }
      const res = await fetch('/api/location', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(nextLoc),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not save location route setup.');
      }
    }

    setSession((prev) => (prev ? { ...prev, savedLocation: nextLoc } : prev));
    navigate('/dashboard');
  }

  function clearServerSessionQuietly(): Promise<void> {
    return new Promise((resolve) => {
      try {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/auth/logout', true);
        xhr.withCredentials = true;
        xhr.timeout = 2000;
        xhr.setRequestHeader('X-Requested-With', 'AgriPriceClient');
        xhr.onloadend = () => resolve();
        xhr.onerror = () => resolve();
        xhr.ontimeout = () => resolve();
        xhr.send();
      } catch {
        resolve();
      }
    });
  }

  async function handleLogout() {
    if (session?.authMode === 'server') {
      await clearServerSessionQuietly();
    }
    try {
      await signOutFirebaseFarmer();
    } catch {
      // Ignore Firebase sign-out errors if user was not signed in via Firebase
    }
    setSession(null);
    setLoginBanner(null);
    navigate('/login');
  }

  if (booting) {
    return (
      <div className="min-h-screen bg-[#F7F8F5] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-lg font-semibold text-[#142119]">
            Loading AgriPrice Intelligence
          </p>
          <p className="text-xs text-[#4E5D52]">Preparing regional market data...</p>
        </div>
      </div>
    );
  }

  return (
    <AppErrorBoundary>
      {(route === '/register' || route === '/login') && (
        <AuthEntryPage
          activeTab={route === '/login' ? 'login' : 'register'}
          initialRegisterContact={registerPrefillContact}
          initialLoginContact={loginPrefillContact}
          loginBanner={loginBanner}
          onSelectTab={(tab, prefillContact) => {
            setLoginBanner(null);
            if (tab === 'register') {
              if (prefillContact) {
                setRegisterPrefillContact(prefillContact);
              }
              navigate('/register');
            } else {
              if (prefillContact) {
                setLoginPrefillContact(prefillContact);
              }
              navigate('/login');
            }
          }}
          onRegistered={(contact, message) => {
            setRegisterPrefillContact('');
            setLoginPrefillContact(contact);
            setLoginBanner(message);
            navigate('/login');
          }}
          onPasswordLogin={handlePasswordLogin}
          onGoogleLogin={handleGoogleLogin}
        />
      )}

      {route === '/location-setup' && session && (
        <LocationSetupPage
          farmerName={session.fullName}
          initialLocation={session.savedLocation}
          onProceedToDashboard={async (selection, initialCategory) => {
            if (initialCategory) {
              setDashboardCategory(initialCategory);
            }
            await handleProceedToDashboard(selection);
          }}
          onLogout={handleLogout}
        />
      )}

      {route === '/dashboard' && session && session.savedLocation && (
        <DashboardPage
          farmerName={session.fullName}
          region={session.savedLocation.region}
          district={session.savedLocation.district}
          place={session.savedLocation.place}
          selectedMandiIds={session.savedLocation.selectedMandiIds}
          initialCategory={dashboardCategory}
          onChangeLocation={() => navigate('/location-setup')}
          onLogout={handleLogout}
        />
      )}
    </AppErrorBoundary>
  );
}
