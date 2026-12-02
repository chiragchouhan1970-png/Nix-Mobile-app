import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { AvatarStudioConfig } from '../src/types';
import {
  getAccessoryDef,
  getCharacterDef,
  getGlassesDef,
  getHatDef,
  isGlassesCompatibleWithCharacter,
  normalizeAvatarStudioConfig,
} from '../src/data/avatarStudioCatalog';

export const CHAR_SOURCES = {
  nix: require('../public/assets/avatar-studio/characters/nix.png'),
  ceaser: require('../public/assets/mascot/ceaser_official.png'),
  bubble: require('../public/assets/avatar-studio/characters/bubble.png'),
  nova: require('../public/assets/avatar-studio/characters/nova.png'),
  pixel: require('../public/assets/avatar-studio/characters/pixel.png'),
  cloud: require('../public/assets/avatar-studio/characters/cloud.png'),
};

export const HAT_SOURCES: Record<string, any> = {
  beret: require('../public/assets/avatar-studio/hats/beret.png'),
  beanie: require('../public/assets/avatar-studio/hats/beanie.png'),
  bucket: require('../public/assets/avatar-studio/hats/bucket.png'),
  wizard: require('../public/assets/avatar-studio/hats/wizard.png'),
  flower_crown: require('../public/assets/avatar-studio/hats/flower_crown.png'),
  party: require('../public/assets/avatar-studio/hats/party.png'),
  cowboy: require('../public/assets/avatar-studio/hats/cowboy.png'),
  baseball: require('../public/assets/avatar-studio/hats/baseball.png'),
};

export const GLASSES_SOURCES: Record<string, any> = {
  smart_black: require('../public/assets/avatar-studio/glasses/smart_black.png'),
  round: require('../public/assets/avatar-studio/glasses/round.png'),
  futuristic: require('../public/assets/avatar-studio/glasses/futuristic.png'),
  purple_tinted: require('../public/assets/avatar-studio/glasses/purple_tinted.png'),
};

export const ACCESSORY_SOURCES: Record<string, any> = {
  bow: require('../public/assets/avatar-studio/accessories/bow.png'),
  stars: require('../public/assets/avatar-studio/accessories/stars.png'),
  flowers: require('../public/assets/avatar-studio/accessories/flowers.png'),
  halo: require('../public/assets/avatar-studio/accessories/halo.png'),
};

interface ExpoAvatarStageProps {
  config: AvatarStudioConfig;
  size?: number;
}

export function ExpoAvatarStage({ config, size = 240 }: ExpoAvatarStageProps) {
  const normalized = normalizeAvatarStudioConfig(config);
  const charDef = getCharacterDef(normalized.character);
  const hatDef = getHatDef(normalized.hat);
  const glassesDef = getGlassesDef(normalized.glasses);
  const accessoryDef = getAccessoryDef(normalized.accessory);

  const ratio = charDef.naturalWidth / charDef.naturalHeight;
  const box = size * 0.72 * (charDef.stageScale ?? 1);
  const charW = ratio >= 1 ? box : box * ratio;
  const charH = ratio >= 1 ? box / ratio : box;
  const left = (size - charW) / 2;
  const top = (size - charH) / 2;

  const canWearGlasses =
    !charDef.hasBuiltInGlasses &&
    glassesDef.id !== 'none' &&
    isGlassesCompatibleWithCharacter(charDef.id, glassesDef.id) &&
    Boolean(GLASSES_SOURCES[glassesDef.id]);

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <View style={[styles.charBounds, { left, top, width: charW, height: charH }]}>
        <Image
          source={CHAR_SOURCES[charDef.id]}
          style={{ width: charW, height: charH }}
          resizeMode="stretch"
        />

        {canWearGlasses && (
          <Image
            source={GLASSES_SOURCES[glassesDef.id]}
            resizeMode="contain"
            style={{
              position: 'absolute',
              width: (charDef.eyeAnchor.widthPct / 100) * charW * (glassesDef.scaleFactor ?? 1),
              height: charH * 0.36,
              left: (charDef.eyeAnchor.leftPct / 100) * charW,
              top: (charDef.eyeAnchor.topPct / 100) * charH,
              transform: [
                { translateX: -((charDef.eyeAnchor.widthPct / 100) * charW * (glassesDef.scaleFactor ?? 1)) / 2 },
                { translateY: -(charH * 0.18) },
                { rotate: `${charDef.eyeAnchor.rotateDeg ?? 0}deg` },
              ],
            }}
          />
        )}

        {hatDef.id !== 'none' && HAT_SOURCES[hatDef.id] && (
          <Image
            source={HAT_SOURCES[hatDef.id]}
            resizeMode="contain"
            style={{
              position: 'absolute',
              width: (charDef.hatAnchor.widthPct / 100) * charW * (hatDef.scaleFactor ?? 1),
              height: (charDef.hatAnchor.widthPct / 100) * charW * (hatDef.scaleFactor ?? 1) * 0.85,
              left: (charDef.hatAnchor.leftPct / 100) * charW,
              top: (charDef.hatAnchor.topPct / 100) * charH,
              transform: [
                { translateX: -((charDef.hatAnchor.widthPct / 100) * charW * (hatDef.scaleFactor ?? 1)) / 2 },
                { translateY: -((charDef.hatAnchor.widthPct / 100) * charW * (hatDef.scaleFactor ?? 1) * 0.68) },
                { rotate: `${charDef.hatAnchor.rotateDeg ?? 0}deg` },
              ],
            }}
          />
        )}

        {accessoryDef.id !== 'none' && ACCESSORY_SOURCES[accessoryDef.id] && (
          <Image
            source={ACCESSORY_SOURCES[accessoryDef.id]}
            resizeMode="contain"
            style={{
              position: 'absolute',
              width: ((accessoryDef.id === 'bow'
                ? charDef.bowAnchor.widthPct
                : accessoryDef.id === 'halo'
                ? charDef.haloAnchor.widthPct
                : charDef.floatingDecorAnchor.widthPct) / 100) * charW,
              height: ((accessoryDef.id === 'bow'
                ? charDef.bowAnchor.widthPct
                : accessoryDef.id === 'halo'
                ? charDef.haloAnchor.widthPct
                : charDef.floatingDecorAnchor.widthPct) / 100) * charW,
              left: ((accessoryDef.id === 'bow'
                ? charDef.bowAnchor.leftPct
                : accessoryDef.id === 'halo'
                ? charDef.haloAnchor.leftPct
                : charDef.floatingDecorAnchor.leftPct) / 100) * charW,
              top: ((accessoryDef.id === 'bow'
                ? charDef.bowAnchor.topPct
                : accessoryDef.id === 'halo'
                ? charDef.haloAnchor.topPct
                : charDef.floatingDecorAnchor.topPct) / 100) * charH,
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  charBounds: {
    position: 'absolute',
    overflow: 'visible',
  },
});
