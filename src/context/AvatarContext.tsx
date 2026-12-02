import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AvatarStudioConfig } from '../types';
import {
  DEFAULT_AVATAR_STUDIO_CONFIG,
  normalizeAvatarStudioConfig,
} from '../data/avatarStudioCatalog';

export const GLOBAL_AVATAR_STORAGE_KEY = 'ceaser_nix_global_avatar_v1';
const LEGACY_PREFS_STORAGE_KEY = 'ceaser_nix_guest_prefs_v2';

interface StoredGlobalAvatar {
  avatarStudio: AvatarStudioConfig;
  companionName: string;
  updatedAt: number;
}

interface AvatarContextValue {
  avatarStudio: AvatarStudioConfig;
  companionName: string;
  setLiveAvatar: (config: AvatarStudioConfig, nextCompanionName?: string) => void;
  patchLiveAvatar: (patch: Partial<AvatarStudioConfig>) => void;
  setCompanionName: (name: string) => void;
  resetGlobalAvatar: () => void;
}

function readInitialGlobalAvatar(): StoredGlobalAvatar {
  try {
    const rawGlobal = localStorage.getItem(GLOBAL_AVATAR_STORAGE_KEY);
    if (rawGlobal) {
      const parsed = JSON.parse(rawGlobal);
      return {
        avatarStudio: normalizeAvatarStudioConfig(parsed?.avatarStudio),
        companionName:
          typeof parsed?.companionName === 'string' && parsed.companionName.trim()
            ? parsed.companionName.trim().slice(0, 32)
            : 'CEASER',
        updatedAt: typeof parsed?.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
    }

    const rawLegacy = localStorage.getItem(LEGACY_PREFS_STORAGE_KEY);
    if (rawLegacy) {
      const parsed = JSON.parse(rawLegacy);
      return {
        avatarStudio: normalizeAvatarStudioConfig(parsed?.avatarStudio),
        companionName:
          typeof parsed?.companionName === 'string' && parsed.companionName.trim()
            ? parsed.companionName.trim().slice(0, 32)
            : 'CEASER',
        updatedAt: Date.now(),
      };
    }
  } catch {
    // Fallback cleanly to defaults
  }

  return {
    avatarStudio: DEFAULT_AVATAR_STUDIO_CONFIG,
    companionName: 'CEASER',
    updatedAt: Date.now(),
  };
}

function writeGlobalAvatarToStorage(state: StoredGlobalAvatar) {
  try {
    localStorage.setItem(GLOBAL_AVATAR_STORAGE_KEY, JSON.stringify(state));

    // Keep legacy prefs key synchronized so existing loaders remain consistent
    const rawLegacy = localStorage.getItem(LEGACY_PREFS_STORAGE_KEY);
    const parsedLegacy = rawLegacy ? JSON.parse(rawLegacy) : {};
    localStorage.setItem(
      LEGACY_PREFS_STORAGE_KEY,
      JSON.stringify({
        ...parsedLegacy,
        avatarStudio: state.avatarStudio,
        companionName: state.companionName,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

const AvatarContext = createContext<AvatarContextValue | undefined>(undefined);

export const AvatarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoredGlobalAvatar>(() => readInitialGlobalAvatar());

  useEffect(() => {
    writeGlobalAvatarToStorage(state);
  }, [state]);

  // Keep multiple tabs / windows synchronized automatically
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === GLOBAL_AVATAR_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setState({
            avatarStudio: normalizeAvatarStudioConfig(parsed?.avatarStudio),
            companionName:
              typeof parsed?.companionName === 'string' && parsed.companionName.trim()
                ? parsed.companionName.trim().slice(0, 32)
                : 'CEASER',
            updatedAt: typeof parsed?.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
          });
        } catch {
          // Ignore malformed event
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setLiveAvatar = useCallback(
    (config: AvatarStudioConfig, nextCompanionName?: string) => {
      setState((prev) => ({
        avatarStudio: normalizeAvatarStudioConfig(config),
        companionName:
          typeof nextCompanionName === 'string'
            ? nextCompanionName.trim().slice(0, 32) || 'CEASER'
            : prev.companionName,
        updatedAt: Date.now(),
      }));
    },
    []
  );

  const patchLiveAvatar = useCallback((patch: Partial<AvatarStudioConfig>) => {
    setState((prev) => ({
      ...prev,
      avatarStudio: normalizeAvatarStudioConfig({ ...prev.avatarStudio, ...patch }),
      updatedAt: Date.now(),
    }));
  }, []);

  const setCompanionName = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      companionName: name.slice(0, 32),
      updatedAt: Date.now(),
    }));
  }, []);

  const resetGlobalAvatar = useCallback(() => {
    setState({
      avatarStudio: DEFAULT_AVATAR_STUDIO_CONFIG,
      companionName: 'CEASER',
      updatedAt: Date.now(),
    });
  }, []);

  return (
    <AvatarContext.Provider
      value={{
        avatarStudio: state.avatarStudio,
        companionName: state.companionName || 'CEASER',
        setLiveAvatar,
        patchLiveAvatar,
        setCompanionName,
        resetGlobalAvatar,
      }}
    >
      {children}
    </AvatarContext.Provider>
  );
};

export function useGlobalAvatar(): AvatarContextValue {
  const ctx = useContext(AvatarContext);
  if (!ctx) {
    throw new Error('useGlobalAvatar must be used inside AvatarProvider');
  }
  return ctx;
}
