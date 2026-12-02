import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AvatarStudioConfig,
} from '../src/types';
import {
  DEFAULT_AVATAR_STUDIO_CONFIG,
  normalizeAvatarStudioConfig,
} from '../src/data/avatarStudioCatalog';

interface AvatarContextValue {
  avatarConfig: AvatarStudioConfig;
  companionName: string;
  setAvatarConfig: (config: AvatarStudioConfig) => void;
  setCompanionName: (name: string) => void;
  saveAvatarSelection: (config: AvatarStudioConfig, name?: string) => void;
}

const STORAGE_KEY = 'ceaser_nix_expo_avatar_studio';

const AvatarContext = createContext<AvatarContextValue>({
  avatarConfig: DEFAULT_AVATAR_STUDIO_CONFIG,
  companionName: 'CEASER',
  setAvatarConfig: () => {},
  setCompanionName: () => {},
  saveAvatarSelection: () => {},
});

export function AvatarProvider({ children }: { children: React.ReactNode }) {
  const [avatarConfig, setAvatarConfigState] = useState<AvatarStudioConfig>(
    DEFAULT_AVATAR_STUDIO_CONFIG
  );
  const [companionName, setCompanionNameState] = useState<string>('CEASER');

  useEffect(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setAvatarConfigState(normalizeAvatarStudioConfig(parsed.avatarConfig));
          if (typeof parsed.companionName === 'string' && parsed.companionName.trim()) {
            setCompanionNameState(parsed.companionName.trim());
          }
        }
      }
    } catch {
      // Ignore storage read errors in native/preview environments
    }
  }, []);

  const persist = (nextConfig: AvatarStudioConfig, nextName: string) => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ avatarConfig: nextConfig, companionName: nextName })
        );
      }
    } catch {
      // Ignore storage write errors
    }
  };

  const setAvatarConfig = (next: AvatarStudioConfig) => {
    const normalized = normalizeAvatarStudioConfig(next);
    setAvatarConfigState(normalized);
    persist(normalized, companionName);
  };

  const setCompanionName = (name: string) => {
    const clean = name.trim() || 'CEASER';
    setCompanionNameState(clean);
    persist(avatarConfig, clean);
  };

  const saveAvatarSelection = (next: AvatarStudioConfig, name?: string) => {
    const normalized = normalizeAvatarStudioConfig(next);
    const cleanName = (name ?? companionName).trim() || 'CEASER';
    setAvatarConfigState(normalized);
    setCompanionNameState(cleanName);
    persist(normalized, cleanName);
  };

  return (
    <AvatarContext.Provider
      value={{
        avatarConfig,
        companionName,
        setAvatarConfig,
        setCompanionName,
        saveAvatarSelection,
      }}
    >
      {children}
    </AvatarContext.Provider>
  );
}

export function useAvatarStudio() {
  return useContext(AvatarContext);
}
