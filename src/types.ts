export type Theme = 'dark' | 'light';
export type ScreenTab = 'home' | 'moments' | 'assistant' | 'explore' | 'profile';
export type AvatarAppearance = 'Classic Lavender' | 'Cosmic Violet' | 'Prism Aura';
export type AuthStage = 'loading' | 'login' | 'reset-password' | 'avatar-setup' | 'main';

export type AvatarCharacterId =
  | 'nix'
  | 'ceaser'
  | 'mushi'
  | 'acoro'
  | 'petali'
  | 'dropi'
  | 'berri'
  | 'puffi'
  | 'bubble'
  | 'nova'
  | 'pixel'
  | 'cloud';
export type AvatarHatId =
  | 'none'
  | 'beret'
  | 'beanie'
  | 'bucket'
  | 'wizard'
  | 'flower_crown'
  | 'party'
  | 'cowboy'
  | 'baseball';
export type AvatarGlassesId =
  | 'none'
  | 'smart_black'
  | 'round'
  | 'futuristic'
  | 'purple_tinted';
export type AvatarAccessoryId =
  | 'none'
  | 'bow'
  | 'headphones'
  | 'flowers'
  | 'halo'
  | 'stars';
export type AvatarColorId =
  | 'lavender'
  | 'violet'
  | 'pink'
  | 'baby_blue'
  | 'mint'
  | 'soft_peach';

export type AvatarExpressionState =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'happy';

export type AvatarMotionStyle =
  | 'sleek_bob'
  | 'orbit_sway'
  | 'plush_bounce'
  | 'cosmic_drift'
  | 'servo_step'
  | 'dreamy_billow'
  | 'woodland_wiggle'
  | 'jaunty_nod'
  | 'petal_sway'
  | 'liquid_jiggle'
  | 'berry_hop'
  | 'fluffy_float';

export interface AvatarStudioConfig {
  character: AvatarCharacterId;
  hat: AvatarHatId;
  glasses: AvatarGlassesId;
  accessory: AvatarAccessoryId;
  color: AvatarColorId;
}

export interface MomentItem {
  id: string;
  type: 'photo' | 'video';
  url: string;
  title: string;
  dateCategory: 'Today' | 'Yesterday' | 'Earlier';
  timestamp: string;
  location: string;
  aspect: 'tall' | 'wide' | 'square';
  videoDuration?: string;
  arTelemetry?: {
    battery: string;
    weather: string;
    compass?: string;
    elevation?: string;
    aiNotes?: string;
  };
  isFavorite?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'ceaser' | 'user';
  text: string;
  time: string;
  attachmentUrl?: string;
  chips?: string[];
}

export interface GlassesSettings {
  name: string;
  firmware: string;
  battery: number;
  caseBattery: number;
  isConnected: boolean;
  tintLevel: 'Clear' | '20% Violet' | '50% Sunglass' | '80% Polarized';
  audioMode: 'Spatial 3D' | 'Active Noise Cancellation' | 'Transparency';
  wakeWordEnabled: boolean;
  hapticFeedback: boolean;
  hudBrightness: number;
  gestureControls: boolean;
  avatarHat: 'Classic Halo' | 'Cyber Star' | 'Neon Wings' | 'None';
  avatarGlasses: 'Black Vision Pro' | 'Neon Violet Visor' | 'Titanium Minimal' | 'None';
  avatarAppearance?: AvatarAppearance;
  companionName?: string;
  avatarStudio?: AvatarStudioConfig;
}

export interface UserPreferences {
  uid: string;
  displayName: string;
  companionName: string;
  avatarAppearance: AvatarAppearance;
  avatarHat: GlassesSettings['avatarHat'];
  avatarGlasses: GlassesSettings['avatarGlasses'];
  avatarCharacter?: AvatarCharacterId;
  avatarHatItem?: AvatarHatId;
  avatarGlassesItem?: AvatarGlassesId;
  avatarAccessory?: AvatarAccessoryId;
  avatarColor?: AvatarColorId;
  theme: Theme;
  tintLevel: GlassesSettings['tintLevel'];
  audioMode: GlassesSettings['audioMode'];
  hudBrightness: number;
  wakeWordEnabled: boolean;
  onboardingCompleted: boolean;
}

