/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  AuthStage,
  AvatarAppearance,
  AvatarCharacterId,
  AvatarStudioConfig,
  GlassesSettings,
  MomentItem,
  ScreenTab,
  Theme,
} from './types';
import { INITIAL_MOMENTS } from './data/mockMoments';
import {
  AVATAR_CHARACTERS,
  DEFAULT_AVATAR_STUDIO_CONFIG,
  getCharacterDef,
  normalizeAvatarStudioConfig,
} from './data/avatarStudioCatalog';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { AvatarCompanionStage } from './components/AvatarCompanionStage';
import { HomeScreen } from './screens/HomeScreen';
import { AssistantScreen } from './screens/AssistantScreen';
import { ExploreScreen } from './screens/ExploreScreen';
import { MomentsScreen } from './screens/MomentsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { LoginScreen } from './screens/LoginScreen';
import { AvatarOnboardingScreen } from './screens/AvatarOnboardingScreen';
import { AvatarStudioScreen } from './screens/AvatarStudioScreen';
import { CaptureModal } from './components/Modals/CaptureModal';
import { TranslateModal } from './components/Modals/TranslateModal';
import { ListenModal } from './components/Modals/ListenModal';
import { MoreSheet } from './components/Modals/MoreSheet';
import { NotificationsModal } from './components/Modals/NotificationsModal';
import { ExpoDevMenuModal } from './components/ExpoDevMenuModal';
import { AvatarProvider, useGlobalAvatar } from './context/AvatarContext';
import {
  createSignedFileUrl,
  getCurrentSession,
  isSupabaseConfigured,
  listAccessibleBuckets,
  loadUserDesktopDevices,
  loadUserFiles,
  loadUserProfile,
  loadUserRecord,
  loadVoiceSettings,
  signOutUser,
  subscribeAuthState,
  SupabaseDesktopDevice,
  SupabaseFileRow,
  SupabaseProfile,
  updateUserPassword,
  upsertUserProfile,
  User,
} from './services/supabase';

const THEME_STORAGE_KEY = 'ceaser_nix_theme';
const GUEST_PREFS_STORAGE_KEY = 'ceaser_nix_guest_prefs_v2';
const GUEST_SESSION_STORAGE_KEY = 'ceaser_nix_guest_active_v1';

const DEFAULT_GLASSES_SETTINGS: GlassesSettings = {
  name: 'CEASER NIX Vision Pro',
  firmware: 'v2.4.1',
  battery: 92,
  caseBattery: 85,
  isConnected: true,
  tintLevel: '20% Violet',
  audioMode: 'Spatial 3D',
  wakeWordEnabled: true,
  hapticFeedback: true,
  hudBrightness: 85,
  gestureControls: true,
  avatarHat: 'None',
  avatarGlasses: 'None',
  avatarAppearance: 'Classic Lavender',
  companionName: 'CEASER',
  avatarStudio: DEFAULT_AVATAR_STUDIO_CONFIG,
};

function getUserPrefsStorageKey(userId?: string | null): string {
  return userId ? `ceaser_nix_user_prefs_v1_${userId}` : GUEST_PREFS_STORAGE_KEY;
}

function readStoredSettings(storageKey: string): GlassesSettings {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_GLASSES_SETTINGS,
        ...parsed,
        avatarHat: 'None',
        avatarGlasses: 'None',
        avatarStudio: normalizeAvatarStudioConfig(parsed.avatarStudio),
      };
    }
  } catch {
    // Ignore storage error
  }
  return DEFAULT_GLASSES_SETTINGS;
}

function resolveCharacterFromAvatarUrl(avatarUrl?: string | null): AvatarCharacterId | null {
  if (!avatarUrl) return null;
  const trimmed = avatarUrl.trim();
  const match = AVATAR_CHARACTERS.find((c) => c.id === trimmed || c.image === trimmed);
  return match ? match.id : null;
}

export default function App() {
  return (
    <AvatarProvider>
      <CeaserAppShell />
    </AvatarProvider>
  );
}

function CeaserAppShell() {
  const {
    avatarStudio: globalAvatarStudio,
    companionName: globalCompanionName,
    setLiveAvatar,
  } = useGlobalAvatar();

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [authStage, setAuthStage] = useState<AuthStage>('loading');
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [supabaseProfile, setSupabaseProfile] = useState<SupabaseProfile | null>(null);
  const [desktopDevices, setDesktopDevices] = useState<SupabaseDesktopDevice[]>([]);
  const [voiceLanguage, setVoiceLanguage] = useState<string | null>(null);
  const [storageBuckets, setStorageBuckets] = useState<
    Array<{ id: string; name: string; public: boolean }>
  >([]);
  const [userFiles, setUserFiles] = useState<SupabaseFileRow[]>([]);
  const [storageMoments, setStorageMoments] = useState<MomentItem[]>([]);
  const [loginNotice, setLoginNotice] = useState<string | null>(null);

  const [isGuest, setIsGuest] = useState<boolean>(() => {
    try {
      return localStorage.getItem(GUEST_SESSION_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const isGuestRef = useRef(isGuest);
  isGuestRef.current = isGuest;

  const [currentTab, setCurrentTab] = useState<ScreenTab>('home');
  const [moments, setMoments] = useState<MomentItem[]>(INITIAL_MOMENTS);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Password recovery form state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [isResetSubmitting, setIsResetSubmitting] = useState(false);

  // Modals state
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);
  const [captureInitialMode, setCaptureInitialMode] = useState<'photo' | 'video'>('photo');
  const [isTranslateOpen, setIsTranslateOpen] = useState(false);
  const [isListenOpen, setIsListenOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isExpoDevOpen, setIsExpoDevOpen] = useState(false);
  const [isAvatarStudioOpen, setIsAvatarStudioOpen] = useState(false);

  // Connected Glasses Hardware & Companion Settings
  const [settings, setSettings] = useState<GlassesSettings>(() =>
    readStoredSettings(GUEST_PREFS_STORAGE_KEY)
  );

  const showNotice = useCallback((msg: string) => {
    setNoticeMessage(msg);
    setTimeout(() => {
      setNoticeMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Persist theme locally
  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Keep settings mirrored with live global avatar state
  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      avatarStudio: globalAvatarStudio,
      companionName: globalCompanionName,
    }));
  }, [globalAvatarStudio, globalCompanionName]);

  // Protected route enforcement: prevent unauthenticated access outside guest mode
  useEffect(() => {
    if (
      (authStage === 'main' || authStage === 'avatar-setup' || authStage === 'reset-password') &&
      !supabaseUser &&
      !isGuest
    ) {
      setAuthStage('login');
    }
  }, [authStage, supabaseUser, isGuest]);

  const clearAuthenticatedData = useCallback(() => {
    setSupabaseProfile(null);
    setDesktopDevices([]);
    setVoiceLanguage(null);
    setStorageBuckets([]);
    setUserFiles([]);
    setStorageMoments([]);
  }, []);

  const syncUserFromSupabase = useCallback(
    async (user: User, keepResetStage = false) => {
      setIsGuest(false);
      isGuestRef.current = false;
      try {
        localStorage.removeItem(GUEST_SESSION_STORAGE_KEY);
      } catch {
        // Ignore
      }

      const localUserSettings = readStoredSettings(getUserPrefsStorageKey(user.id));

      try {
        const [
          profileRes,
          userRecordRes,
          voiceRes,
          devicesRes,
          filesRes,
          bucketsRes,
        ] = await Promise.allSettled([
          loadUserProfile(user.id),
          loadUserRecord(user.id),
          loadVoiceSettings(user.id),
          loadUserDesktopDevices(user.id),
          loadUserFiles(user.id),
          listAccessibleBuckets(),
        ]);

        // Handle rejected auth/JWT session cleanly
        if (profileRes.status === 'rejected') {
          const reason = profileRes.reason;
          const status = (reason as { status?: number })?.status;
          const msg = reason instanceof Error ? reason.message.toLowerCase() : '';
          if (status === 401 || msg.includes('jwt') || msg.includes('expired')) {
            await signOutUser().catch(() => {});
            setSupabaseUser(null);
            clearAuthenticatedData();
            setLoginNotice('Your session expired. Please sign in again.');
            setAuthStage('login');
            return;
          }
        }

        const profile = profileRes.status === 'fulfilled' ? profileRes.value : null;
        const userRecord = userRecordRes.status === 'fulfilled' ? userRecordRes.value : null;
        const voice = voiceRes.status === 'fulfilled' ? voiceRes.value : null;
        const devices = devicesRes.status === 'fulfilled' ? devicesRes.value : [];
        const files = filesRes.status === 'fulfilled' ? filesRes.value : [];
        const buckets = bucketsRes.status === 'fulfilled' ? bucketsRes.value : [];

        setSupabaseProfile(profile);
        setVoiceLanguage(voice?.language || null);
        setDesktopDevices(devices);
        setUserFiles(files);
        setStorageBuckets(buckets);

        // If user has files in accessible storage buckets, build Moments previews cleanly via signed URLs
        if (files.length > 0 && buckets.length > 0) {
          const defaultBucket = buckets[0].name;
          const resolvedStorageMoments: MomentItem[] = [];
          for (const file of files.slice(0, 12)) {
            const path = file.storage_path?.trim();
            if (!path) continue;
            const fileTypeLower = (file.file_type || '').toLowerCase();
            const isVideo = fileTypeLower.includes('video') || /\.(mp4|mov|webm)$/i.test(path);
            const isImage =
              fileTypeLower.includes('image') || /\.(png|jpe?g|webp|gif)$/i.test(path);
            if (!isVideo && !isImage) continue;

            const bucketCandidate = path.includes('/') ? path.split('/')[0] : '';
            const matchedBucket =
              buckets.find((b) => b.name === bucketCandidate)?.name || defaultBucket;
            const cleanObjectPath =
              matchedBucket === bucketCandidate && path.includes('/')
                ? path.slice(matchedBucket.length + 1)
                : path;

            const signedUrl = await createSignedFileUrl(matchedBucket, cleanObjectPath, 3600);
            if (!signedUrl) continue;

            resolvedStorageMoments.push({
              id: `sb-file-${file.id}`,
              type: isVideo ? 'video' : 'photo',
              url: signedUrl,
              title: file.name || 'Cloud Capture',
              dateCategory: 'Today',
              timestamp: new Date(file.created_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
              location: userRecord?.email ? 'Supabase Storage' : 'Cloud Archive',
              aspect: 'tall',
            });
          }
          setStorageMoments(resolvedStorageMoments);
        } else {
          setStorageMoments([]);
        }

        const characterFromDb = resolveCharacterFromAvatarUrl(profile?.avatar_url);
        const mergedStudio = normalizeAvatarStudioConfig({
          ...(localUserSettings.avatarStudio || DEFAULT_AVATAR_STUDIO_CONFIG),
          ...(characterFromDb ? { character: characterFromDb } : {}),
        });
        const mergedCompanion = localUserSettings.companionName || 'CEASER';

        setLiveAvatar(mergedStudio, mergedCompanion);
        setSettings({
          ...localUserSettings,
          companionName: mergedCompanion,
          avatarStudio: mergedStudio,
        });

        if (!keepResetStage) {
          setAuthStage(profile?.onboarding_completed ? 'main' : 'avatar-setup');
        }
      } catch {
        setLiveAvatar(
          normalizeAvatarStudioConfig(localUserSettings.avatarStudio),
          localUserSettings.companionName || 'CEASER'
        );
        setSettings(localUserSettings);
        if (!keepResetStage) {
          setAuthStage('avatar-setup');
        }
      }
    },
    [clearAuthenticatedData, setLiveAvatar]
  );

  // Initialize Supabase session persistence and real-time auth state listener
  useEffect(() => {
    let mounted = true;

    // Detect expired or invalid auth callback links from URL hash/query cleanly
    if (typeof window !== 'undefined') {
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const searchParams = new URLSearchParams(window.location.search);
      const authErrorDesc =
        hashParams.get('error_description') || searchParams.get('error_description');
      const authErrorCode = hashParams.get('error_code') || searchParams.get('error_code');
      const isRecoveryLink =
        hashParams.get('type') === 'recovery' || searchParams.get('type') === 'recovery';

      if (authErrorDesc || authErrorCode) {
        setLoginNotice(
          authErrorCode === 'otp_expired'
            ? 'That verification or recovery link has expired. Please request a fresh one.'
            : 'Authentication link could not be verified. Please sign in or request a new link.'
        );
        window.history.replaceState(null, '', window.location.pathname);
      } else if (isRecoveryLink) {
        setAuthStage('reset-password');
      }
    }

    const bootstrapAuth = async () => {
      if (!isSupabaseConfigured) {
        if (!mounted) return;
        setSupabaseUser(null);
        setAuthStage(isGuestRef.current ? 'main' : 'login');
        return;
      }

      try {
        const session = await getCurrentSession();
        if (!mounted) return;
        if (session?.user) {
          setSupabaseUser(session.user);
          const hash = typeof window !== 'undefined' ? window.location.hash : '';
          await syncUserFromSupabase(session.user, hash.includes('type=recovery'));
        } else {
          setSupabaseUser(null);
          clearAuthenticatedData();
          setAuthStage(isGuestRef.current ? 'main' : 'login');
        }
      } catch {
        if (!mounted) return;
        setSupabaseUser(null);
        clearAuthenticatedData();
        setLoginNotice('Session could not be restored. Please sign in again.');
        setAuthStage(isGuestRef.current ? 'main' : 'login');
      }
    };

    void bootstrapAuth();

    const unsubscribe = subscribeAuthState((event, session) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        setSupabaseUser(session?.user ?? null);
        setResetError(null);
        setResetSuccess(null);
        setAuthStage('reset-password');
        if (session?.user) {
          void syncUserFromSupabase(session.user, true);
        }
        return;
      }

      if (event === 'SIGNED_OUT' || !session?.user) {
        setSupabaseUser(null);
        clearAuthenticatedData();
        setSettings(readStoredSettings(GUEST_PREFS_STORAGE_KEY));
        setAuthStage(isGuestRef.current ? 'main' : 'login');
        return;
      }

      setSupabaseUser(session.user);
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'INITIAL_SESSION') {
        void syncUserFromSupabase(session.user, false);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [clearAuthenticatedData, syncUserFromSupabase]);

  const triggerHaptic = () => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignored
      }
    }
  };

  const persistCurrentPreferences = async (
    nextSettings: GlassesSettings,
    onboardingCompleted = true,
    syncAvatarUrl = false
  ) => {
    const key = getUserPrefsStorageKey(supabaseUser?.id);
    try {
      localStorage.setItem(key, JSON.stringify(nextSettings));
    } catch {
      // Ignore
    }

    if (supabaseUser) {
      const studio = normalizeAvatarStudioConfig(nextSettings.avatarStudio);
      const charDef = getCharacterDef(studio.character);
      const fallbackName =
        supabaseProfile?.display_name ||
        (supabaseUser.user_metadata?.display_name as string | undefined) ||
        (supabaseUser.user_metadata?.full_name as string | undefined) ||
        supabaseUser.email?.split('@')[0] ||
        'CEASER Explorer';

      const shouldWriteAvatarUrl = syncAvatarUrl || !supabaseProfile?.avatar_url;

      try {
        const updatedProfile = await upsertUserProfile(supabaseUser.id, {
          display_name: fallbackName,
          ...(shouldWriteAvatarUrl ? { avatar_url: charDef.image } : {}),
          onboarding_completed: onboardingCompleted,
        });
        if (updatedProfile) {
          setSupabaseProfile(updatedProfile);
        }
      } catch {
        // Keep local customizations if profile update encounters a transient error
      }
    }
  };

  const handleToggleTheme = () => {
    triggerHaptic();
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  const handleUpdateSettings = (newSettings: Partial<GlassesSettings>) => {
    triggerHaptic();
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      void persistCurrentPreferences(updated, authStage === 'main');
      return updated;
    });
  };

  const handleUpdateDisplayName = async (nextName: string) => {
    const clean = nextName.trim().slice(0, 64);
    if (!clean) return;
    if (!supabaseUser) {
      showNotice('Sign in to sync your profile name to Supabase.');
      return;
    }
    try {
      const updatedProfile = await upsertUserProfile(supabaseUser.id, {
        display_name: clean,
      });
      if (updatedProfile) {
        setSupabaseProfile(updatedProfile);
      }
      showNotice('Profile name updated.');
    } catch {
      showNotice('Unable to save profile name right now.');
    }
  };

  const handleAddMoment = (newMoment: MomentItem) => {
    triggerHaptic();
    setMoments((prev) => [newMoment, ...prev]);
  };

  const handleSelectTab = (tab: ScreenTab) => {
    triggerHaptic();
    setIsAvatarStudioOpen(false);
    setCurrentTab(tab);
  };

  const handleSaveAvatarStudio = async (
    config: AvatarStudioConfig,
    companionName: string
  ) => {
    triggerHaptic();
    const normalized = normalizeAvatarStudioConfig(config);
    const cleanName = companionName.trim() || 'CEASER';
    setLiveAvatar(normalized, cleanName);
    const updated: GlassesSettings = {
      ...settings,
      companionName: cleanName,
      avatarStudio: normalized,
    };
    setSettings(updated);
    await persistCurrentPreferences(updated, true, true);
    showNotice(`${cleanName} look saved across CEASER NIX.`);
  };

  const handleContinueAsGuest = () => {
    triggerHaptic();
    setLoginNotice(null);
    setIsGuest(true);
    try {
      localStorage.setItem(GUEST_SESSION_STORAGE_KEY, 'true');
    } catch {
      // Ignore
    }
    setIsAvatarStudioOpen(false);
    setCurrentTab('home');
    setAuthStage('main');
    showNotice('Welcome back. Your glasses are ready.');
  };

  const handleSaveAvatarOnboarding = async (prefs: {
    companionName: string;
    avatarAppearance: AvatarAppearance;
    avatarHat: GlassesSettings['avatarHat'];
    avatarGlasses: GlassesSettings['avatarGlasses'];
  }) => {
    triggerHaptic();
    setLiveAvatar(globalAvatarStudio, prefs.companionName);
    const updated: GlassesSettings = {
      ...settings,
      companionName: prefs.companionName,
      avatarAppearance: prefs.avatarAppearance,
      avatarHat: prefs.avatarHat,
      avatarGlasses: prefs.avatarGlasses,
      avatarStudio: globalAvatarStudio,
    };
    setSettings(updated);
    await persistCurrentPreferences(updated, true, true);
    setCurrentTab('home');
    setAuthStage('main');
    showNotice(`${prefs.companionName} calibrated. Welcome back.`);
  };

  const handleSkipAvatarOnboarding = async () => {
    triggerHaptic();
    await persistCurrentPreferences(settings, true, false);
    setCurrentTab('home');
    setAuthStage('main');
  };

  const handlePasswordRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    if (newPassword.length < 6) {
      setResetError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setIsResetSubmitting(true);
    try {
      await updateUserPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setResetSuccess('Password updated successfully.');
      if (typeof window !== 'undefined' && window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }
      setTimeout(() => {
        setAuthStage(supabaseProfile?.onboarding_completed ? 'main' : 'avatar-setup');
      }, 900);
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      setResetError(
        msg.includes('expired') || msg.includes('session')
          ? 'This recovery session has expired. Request a new reset email from Sign In.'
          : 'Unable to update password. Please try requesting a new recovery link.'
      );
    } finally {
      setIsResetSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    triggerHaptic();
    setIsGuest(false);
    isGuestRef.current = false;
    try {
      localStorage.removeItem(GUEST_SESSION_STORAGE_KEY);
      localStorage.removeItem('ceaser_nix_supabase_auth_v1');
    } catch {
      // Ignore
    }
    setIsAvatarStudioOpen(false);
    setLoginNotice('You have been logged out.');
    try {
      await signOutUser();
    } catch {
      // Proceed with local sign-out cleanup even if network call fails
    }
    setSupabaseUser(null);
    clearAuthenticatedData();
    setCurrentTab('home');
    setAuthStage('login');
    showNotice('Logged out.');
  };

  const isDark = theme === 'dark';
  const resolvedDisplayName =
    supabaseProfile?.display_name ||
    (supabaseUser?.user_metadata?.display_name as string | undefined) ||
    (supabaseUser?.user_metadata?.full_name as string | undefined) ||
    supabaseUser?.email?.split('@')[0] ||
    (isGuest ? 'Guest Explorer' : 'Alex Chen');

  const combinedMoments =
    storageMoments.length > 0 ? [...storageMoments, ...moments] : moments;

  return (
    <div
      className={`w-full h-full min-h-[100dvh] flex items-center justify-center select-none overflow-hidden ${
        isDark
          ? 'bg-[#030107]'
          : 'bg-gradient-to-br from-[#ede6f6] via-[#e9e0f4] to-[#e4daef]'
      }`}
    >
      {/* Native Mobile App Container */}
      <div
        className={`w-full sm:max-w-[420px] h-[100dvh] sm:h-[852px] sm:max-h-[94dvh] flex flex-col relative overflow-hidden transition-colors duration-500 sm:rounded-[44px] ${
          isDark
            ? 'bg-radial-[at_top_center] from-[#140b26] via-[#090412] to-[#040108] text-white sm:shadow-[0_24px_64px_rgba(0,0,0,0.8)] sm:border sm:border-purple-500/20'
            : 'bg-[linear-gradient(170deg,#fcf7fc_0%,#f5edf7_40%,#efe3f6_75%,#e8d9f4_100%)] text-neutral-900 sm:shadow-[0_24px_60px_rgba(124,58,237,0.12),0_4px_16px_rgba(17,24,39,0.04)] sm:border sm:border-white/90'
        }`}
      >
        {/* Subtle Ambient Nebula Glow Layers */}
        <div
          className={`absolute -top-12 -right-12 w-88 h-88 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 ${
            isDark ? 'bg-purple-600/15' : 'bg-purple-200/45'
          }`}
        />
        <div
          className={`absolute bottom-20 -left-10 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 ${
            isDark ? 'bg-indigo-700/10' : 'bg-pink-200/35'
          }`}
        />

        {/* Delicate Silky Diagonal Wave Wash (Light Mode) */}
        {!isDark && (
          <svg
            aria-hidden="true"
            viewBox="0 0 420 852"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
          >
            <defs>
              <linearGradient id="ceaserWaveTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#eadcf8" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#e1cbf7" stopOpacity="0.48" />
              </linearGradient>
              <linearGradient id="ceaserWaveBottom" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e7d6fa" stopOpacity="0.52" />
                <stop offset="65%" stopColor="#f7effd" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M420 80 C 310 185, 290 385, 190 500 C 110 595, 20 620, 0 680 L 0 852 L 420 852 Z"
              fill="url(#ceaserWaveBottom)"
            />
            <path
              d="M0 0 L420 0 L420 265 C330 220, 260 320, 145 360 C65 390, 20 435, 0 470 Z"
              fill="url(#ceaserWaveTop)"
            />
          </svg>
        )}

        {/* Subtle In-App Personality Toast */}
        {noticeMessage && (
          <div className="absolute top-14 left-5 right-5 z-50 flex justify-center pointer-events-none">
            <div
              className={`px-4 py-2 rounded-full text-xs font-medium backdrop-blur-xl border shadow-lg animate-fade-slide ${
                isDark
                  ? 'bg-[#1b1130]/92 border-purple-500/35 text-purple-100 shadow-[0_8px_24px_rgba(0,0,0,0.5)]'
                  : 'bg-white/92 border-purple-200/80 text-purple-950 shadow-[0_8px_24px_rgba(124,58,237,0.14)]'
              }`}
            >
              ✦ {noticeMessage}
            </div>
          </div>
        )}

        {/* Loading Auth State */}
        {authStage === 'loading' && (
          <div className="flex-1 flex flex-col items-center justify-center z-10 px-6 text-center">
            <div className="mb-4">
              <AvatarCompanionStage
                theme={theme}
                config={settings.avatarStudio}
                size="md"
                animateFloat
                expression="thinking"
              />
            </div>
            <p className={`text-xs font-medium tracking-wide ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>
              One moment. Even intelligence needs a second...
            </p>
          </div>
        )}

        {/* 1. AI Companion Login Screen */}
        {authStage === 'login' && (
          <LoginScreen
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onContinueAsGuest={handleContinueAsGuest}
            onEmailRegistered={() => setAuthStage('avatar-setup')}
            initialNotice={loginNotice}
            avatarStudio={settings.avatarStudio}
          />
        )}

        {/* 1b. Password Recovery Completion Screen */}
        {authStage === 'reset-password' && (
          <div className="flex-1 flex flex-col justify-center px-6 z-10">
            <div className="flex flex-col items-center text-center mb-6">
              <AvatarCompanionStage
                theme={theme}
                config={settings.avatarStudio}
                size="md"
                animateFloat
                expression="listening"
              />
              <h2
                className={`mt-4 text-2xl font-extrabold font-['Space_Grotesk'] ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}
              >
                Set new password
              </h2>
              <p className={`text-xs mt-1 ${isDark ? 'text-neutral-300' : 'text-neutral-600'}`}>
                Choose a new password for your CEASER account.
              </p>
            </div>

            {resetError && (
              <div
                className={`mb-3 p-3 rounded-2xl border text-xs flex items-start space-x-2 ${
                  isDark
                    ? 'bg-red-950/40 border-red-500/30 text-red-200'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div
                className={`mb-3 p-3 rounded-2xl border text-xs flex items-start space-x-2 ${
                  isDark
                    ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                <span>{resetSuccess}</span>
              </div>
            )}

            <form onSubmit={handlePasswordRecoverySubmit} className="space-y-3">
              <div
                className={`flex items-center h-12 px-3.5 rounded-2xl border ${
                  isDark
                    ? 'bg-[#150f24]/90 border-purple-500/25 text-white'
                    : 'bg-white/95 border-purple-200 text-neutral-900'
                }`}
              >
                <Lock className="w-4 h-4 text-purple-400 mr-2.5 shrink-0" />
                <input
                  type={showResetPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (6+ chars)"
                  required
                  minLength={6}
                  className="w-full bg-transparent text-sm focus:outline-hidden placeholder:text-neutral-400"
                />
                <button
                  type="button"
                  onClick={() => setShowResetPassword((prev) => !prev)}
                  className="text-neutral-400 hover:text-purple-400 p-1"
                >
                  {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div
                className={`flex items-center h-12 px-3.5 rounded-2xl border ${
                  isDark
                    ? 'bg-[#150f24]/90 border-purple-500/25 text-white'
                    : 'bg-white/95 border-purple-200 text-neutral-900'
                }`}
              >
                <Lock className="w-4 h-4 text-purple-400 mr-2.5 shrink-0" />
                <input
                  type={showResetPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  minLength={6}
                  className="w-full bg-transparent text-sm focus:outline-hidden placeholder:text-neutral-400"
                />
              </div>

              <button
                type="submit"
                disabled={isResetSubmitting}
                className="w-full h-12 rounded-2xl font-semibold text-sm bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white shadow-lg disabled:opacity-60"
              >
                {isResetSubmitting ? 'Updating...' : 'Save New Password'}
              </button>

              <button
                type="button"
                onClick={() => void handleSignOut()}
                className={`w-full h-10 rounded-xl text-xs font-semibold ${
                  isDark ? 'text-purple-300 hover:bg-white/5' : 'text-purple-700 hover:bg-white/60'
                }`}
              >
                Back to Sign In
              </button>
            </form>
          </div>
        )}

        {/* 2. Optional Personal AI Avatar Onboarding */}
        {authStage === 'avatar-setup' && (
          <AvatarOnboardingScreen
            theme={theme}
            onToggleTheme={handleToggleTheme}
            initialCompanionName={settings.companionName || 'CEASER'}
            initialAppearance={settings.avatarAppearance || 'Classic Lavender'}
            initialHat={settings.avatarHat}
            initialGlasses={settings.avatarGlasses}
            avatarStudio={settings.avatarStudio}
            onSavePreferences={handleSaveAvatarOnboarding}
            onSkip={handleSkipAvatarOnboarding}
          />
        )}

        {/* 3. Main 5-Screen CEASER NIX Application */}
        {authStage === 'main' && isAvatarStudioOpen && (
          <div className="flex-1 flex flex-col relative overflow-hidden z-10">
            {/* Compact Mobile Status Bar */}
            <div className="w-full pt-2 px-5 pb-1 shrink-0 flex items-center justify-between text-xs tracking-tight">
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
              <span className={`text-[11px] font-semibold ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>
                {settings.battery}%
              </span>
            </div>

            <AvatarStudioScreen
              theme={theme}
              initialConfig={settings.avatarStudio || DEFAULT_AVATAR_STUDIO_CONFIG}
              initialCompanionName={settings.companionName || 'CEASER'}
              onBack={() => {
                triggerHaptic();
                setIsAvatarStudioOpen(false);
              }}
              onSaveAvatar={handleSaveAvatarStudio}
            />
          </div>
        )}

        {authStage === 'main' && !isAvatarStudioOpen && (
          <>
            <Header
              theme={theme}
              onToggleTheme={handleToggleTheme}
              batteryLevel={settings.battery}
              isConnected={settings.isConnected}
              isGuest={isGuest}
              showDeviceSync={currentTab === 'home'}
              onOpenNotifications={() => {
                triggerHaptic();
                setIsNotificationsOpen(true);
              }}
            />

            <main className="flex-1 flex flex-col relative overflow-hidden z-10">
              <div key={currentTab} className="flex-1 flex flex-col min-h-0 animate-screen-enter">
                {currentTab === 'home' && (
                  <HomeScreen
                    theme={theme}
                    onNavigateTab={handleSelectTab}
                    batteryLevel={settings.battery}
                    companionName={globalCompanionName}
                    avatarAppearance={settings.avatarAppearance}
                    avatarStudio={globalAvatarStudio}
                  />
                )}

                {currentTab === 'assistant' && (
                  <AssistantScreen
                    theme={theme}
                    onBack={() => handleSelectTab('home')}
                    onOpenCapture={() => {
                      triggerHaptic();
                      setCaptureInitialMode('photo');
                      setIsCaptureOpen(true);
                    }}
                    onOpenTranslate={() => {
                      triggerHaptic();
                      setIsTranslateOpen(true);
                    }}
                    batteryLevel={settings.battery}
                    companionName={globalCompanionName}
                    avatarAppearance={settings.avatarAppearance}
                    avatarStudio={globalAvatarStudio}
                    authenticatedUserId={supabaseUser?.id || null}
                    onShowNotice={showNotice}
                  />
                )}

                {currentTab === 'explore' && (
                  <ExploreScreen
                    theme={theme}
                    onNavigateTab={handleSelectTab}
                    onOpenCapture={() => {
                      triggerHaptic();
                      setCaptureInitialMode('photo');
                      setIsCaptureOpen(true);
                    }}
                    onOpenListen={() => {
                      triggerHaptic();
                      setIsListenOpen(true);
                    }}
                    onOpenTranslate={() => {
                      triggerHaptic();
                      setIsTranslateOpen(true);
                    }}
                    onOpenMore={() => {
                      triggerHaptic();
                      setIsMoreOpen(true);
                    }}
                    avatarAppearance={settings.avatarAppearance}
                    avatarStudio={globalAvatarStudio}
                  />
                )}

                {currentTab === 'moments' && (
                  <MomentsScreen
                    theme={theme}
                    moments={combinedMoments}
                    onOpenCapture={() => {
                      triggerHaptic();
                      setCaptureInitialMode('photo');
                      setIsCaptureOpen(true);
                    }}
                    onShowNotice={showNotice}
                  />
                )}

                {currentTab === 'profile' && (
                  <ProfileScreen
                    theme={theme}
                    settings={settings}
                    displayName={resolvedDisplayName}
                    userEmail={supabaseUser?.email || null}
                    isGuest={isGuest}
                    desktopDevices={desktopDevices}
                    voiceLanguage={voiceLanguage}
                    storageBucketsCount={storageBuckets.length}
                    userFilesCount={userFiles.length}
                    onUpdateSettings={handleUpdateSettings}
                    onUpdateDisplayName={handleUpdateDisplayName}
                    onOpenAvatarStudio={() => {
                      triggerHaptic();
                      setIsAvatarStudioOpen(true);
                    }}
                    onOpenMore={() => {
                      triggerHaptic();
                      setIsMoreOpen(true);
                    }}
                    onSignOut={handleSignOut}
                    onShowNotice={showNotice}
                  />
                )}
              </div>
            </main>

            <Navigation
              currentTab={currentTab}
              onSelectTab={handleSelectTab}
              theme={theme}
            />

            {/* Global Action Modals */}
            <CaptureModal
              isOpen={isCaptureOpen}
              onClose={() => setIsCaptureOpen(false)}
              onPhotoCaptured={handleAddMoment}
              isDark={isDark}
              initialMode={captureInitialMode}
            />

            <TranslateModal
              isOpen={isTranslateOpen}
              onClose={() => setIsTranslateOpen(false)}
              isDark={isDark}
            />

            <ListenModal
              isOpen={isListenOpen}
              onClose={() => setIsListenOpen(false)}
              isDark={isDark}
            />

            <MoreSheet
              isOpen={isMoreOpen}
              onClose={() => setIsMoreOpen(false)}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              theme={theme}
            />

            <NotificationsModal
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              theme={theme}
            />

            <ExpoDevMenuModal
              isOpen={isExpoDevOpen}
              onClose={() => setIsExpoDevOpen(false)}
            />
          </>
        )}

        {/* Native Mobile Home Swipe Indicator Bar */}
        <div className="w-full pb-1.5 pt-0.5 shrink-0 flex justify-center pointer-events-none z-30">
          <div
            className={`w-32 h-1 rounded-full transition-colors ${
              isDark ? 'bg-white/25' : 'bg-purple-500/35'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
