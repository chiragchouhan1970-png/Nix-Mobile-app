import { AvatarCharacterId } from '../types';
import { getCharacterDef } from './avatarStudioCatalog';

export const CEASER_LOGIN_GREETINGS = [
  "Connected. Looking sharp already.",
  "Your glasses are ready. Are you?",
  "Welcome back. Missed a few interesting things?",
];

export const CEASER_HOME_REACTIONS = (
  battery: number,
  companionName = 'CEASER',
  characterId?: AvatarCharacterId
) => {
  const charDef = getCharacterDef(characterId);
  return [
    charDef.animation.greetingLine,
    `Battery at ${battery}%. Ready for what's next.`,
    `${companionName} (${charDef.name}) is calibrated and clear.`,
    "Your glasses are ready. Are you?",
  ];
};

export const CEASER_NOTIFICATIONS = (battery: number) => [
  `Connected and synced. Battery at ${battery}%.`,
  `Battery at ${battery}%. Up to 7.5 hours of HUD vision remaining.`,
  "Your glasses are ready. Are you?",
  "Spatial 3D audio profile active.",
];

export const CEASER_ASSISTANT_THINKING = [
  "Thinking...",
  "Analyzing your view...",
  "Connecting the dots...",
];

export function generateCeaserDemoReply(
  input: string,
  battery: number,
  companionName = 'CEASER',
  characterId?: AvatarCharacterId
): { reply: string; chips: string[]; action?: 'capture' | 'translate' } {
  const lower = input.toLowerCase();
  const charDef = getCharacterDef(characterId);

  if (lower.includes('look') || lower.includes('see') || lower.includes('what am i')) {
    return {
      reply:
        "Your 12MP POV optics are clear and aligned. Open the Camera viewfinder anytime to frame a scene or inspect details in front of you.",
      chips: ['Take 4K capture', 'Translate sign', 'Battery & Range'],
    };
  }

  if (lower.includes('translate')) {
    return {
      reply:
        "Opening Live Translation HUD. Aim your glasses at any sign, menu, or text for instant optical overlays.",
      chips: ['What am I looking at?', 'Battery & Range', 'Take 4K capture'],
      action: 'translate',
    };
  }

  if (
    lower.includes('capture') ||
    lower.includes('photo') ||
    lower.includes('picture') ||
    lower.includes('snapshot')
  ) {
    return {
      reply:
        "Launching your smart glasses viewfinder. Tap the shutter whenever a moment feels worth keeping.",
      chips: ['What am I looking at?', 'Translate sign', 'Battery & Range'],
      action: 'capture',
    };
  }

  if (lower.includes('battery') || lower.includes('charge') || lower.includes('range')) {
    return {
      reply: `Your glasses are at ${battery}% battery — roughly 7.5 hours of active HUD vision, plus 85% reserve in your charging case.`,
      chips: ['What am I looking at?', 'Spatial audio', 'Take 4K capture'],
    };
  }

  if (lower.includes('coffee') || lower.includes('tired') || lower.includes('morning')) {
    return {
      reply:
        "Good morning! Grab a strong espresso—I'll keep your HUD crisp, notifications quiet, and optics ready.",
      chips: ['What am I looking at?', 'Translate sign', 'Battery & Range'],
    };
  }

  if (lower.includes('who are you') || lower.includes('ceaser') || lower.includes('name')) {
    return {
      reply: `I'm ${companionName} (${charDef.name}), ${charDef.tagline.toLowerCase()}. ${charDef.animation.greetingLine}`,
      chips: ['What am I looking at?', 'Translate sign', 'Battery & Range'],
    };
  }

  if (lower.includes('audio') || lower.includes('music') || lower.includes('sound')) {
    return {
      reply:
        "Spatial 3D audio is active and balanced. You can fine-tune noise cancellation or transparency modes anytime in Discover.",
      chips: ['What am I looking at?', 'Battery & Range', 'Translate sign'],
    };
  }

  return {
    reply: `${charDef.animation.greetingLine} Tell me what you'd like to capture, translate, or check on your CEASER NIX glasses.`,
    chips: ['What am I looking at?', 'Translate sign', 'Take 4K capture'],
  };
}
