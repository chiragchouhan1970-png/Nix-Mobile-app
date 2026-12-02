import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  AVATAR_ACCESSORIES,
  AVATAR_CHARACTERS,
  AVATAR_GLASSES,
  AVATAR_HATS,
  DEFAULT_AVATAR_STUDIO_CONFIG,
  getCharacterDef,
  isGlassesCompatibleWithCharacter,
} from '../src/data/avatarStudioCatalog';
import { AvatarStudioConfig } from '../src/types';
import { useAvatarStudio } from './_avatarContext';
import {
  ACCESSORY_SOURCES,
  CHAR_SOURCES,
  ExpoAvatarStage,
  GLASSES_SOURCES,
  HAT_SOURCES,
} from './_expoAvatarStage';

export default function AvatarStudioRoute() {
  const router = useRouter();
  const { avatarConfig, companionName, saveAvatarSelection } = useAvatarStudio();
  const [draft, setDraft] = useState<AvatarStudioConfig>(avatarConfig);
  const [saved, setSaved] = useState(true);

  const update = (patch: Partial<AvatarStudioConfig>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color="#ffffff" />
        </Pressable>
        <Text style={styles.title}>Avatar Studio</Text>
        <View style={styles.statusPill}>
          <Text style={styles.statusText}>{saved ? 'Saved' : 'Unsaved'}</Text>
        </View>
      </View>

      <View style={styles.stageCard}>
        <ExpoAvatarStage config={draft} size={200} />
        <Text style={styles.stageCaption}>{draft.character.toUpperCase()}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.gridWrap}>
        <Text style={styles.sectionLabel}>CHARACTERS</Text>
        <View style={styles.row}>
          {AVATAR_CHARACTERS.map((char) => (
            <Pressable
              key={char.id}
              onPress={() => update({ character: char.id })}
              style={[styles.card, draft.character === char.id && styles.cardActive]}
            >
              <Image source={CHAR_SOURCES[char.id]} style={styles.thumb} resizeMode="contain" />
              <Text style={styles.cardLabel}>{char.name}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>HATS</Text>
        <View style={styles.row}>
          {AVATAR_HATS.map((hat) => (
            <Pressable
              key={hat.id}
              onPress={() => update({ hat: hat.id })}
              style={[styles.card, draft.hat === hat.id && styles.cardActive]}
            >
              {HAT_SOURCES[hat.id] ? (
                <Image source={HAT_SOURCES[hat.id]} style={styles.thumb} resizeMode="contain" />
              ) : (
                <Ionicons name="ban-outline" size={24} color="#9ca3af" />
              )}
              <Text style={styles.cardLabel}>{hat.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>GLASSES</Text>
        <View style={styles.row}>
          {AVATAR_GLASSES.map((item) => {
            const compatible = isGlassesCompatibleWithCharacter(draft.character, item.id);
            const active = getCharacterDef(draft.character).hasBuiltInGlasses
              ? item.id === 'smart_black'
              : draft.glasses === item.id;
            return (
              <Pressable
                key={item.id}
                disabled={!compatible}
                onPress={() => compatible && update({ glasses: item.id })}
                style={[styles.card, active && styles.cardActive, !compatible && styles.cardDisabled]}
              >
                {GLASSES_SOURCES[item.id] ? (
                  <Image source={GLASSES_SOURCES[item.id]} style={styles.thumb} resizeMode="contain" />
                ) : (
                  <Ionicons name="ban-outline" size={24} color="#9ca3af" />
                )}
                <Text style={styles.cardLabel}>{compatible ? item.label : 'Unavailable'}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>ACCESSORIES</Text>
        <View style={styles.row}>
          {AVATAR_ACCESSORIES.map((acc) => (
            <Pressable
              key={acc.id}
              onPress={() => update({ accessory: acc.id })}
              style={[styles.card, draft.accessory === acc.id && styles.cardActive]}
            >
              {ACCESSORY_SOURCES[acc.id] ? (
                <Image source={ACCESSORY_SOURCES[acc.id]} style={styles.thumb} resizeMode="contain" />
              ) : (
                <Ionicons name="ban-outline" size={24} color="#9ca3af" />
              )}
              <Text style={styles.cardLabel}>{acc.label}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footerActions}>
        <Pressable
          style={styles.resetButton}
          onPress={() => {
            setDraft(DEFAULT_AVATAR_STUDIO_CONFIG);
            setSaved(false);
          }}
        >
          <Text style={styles.resetText}>Reset</Text>
        </Pressable>
        <Pressable
          style={styles.saveButton}
          onPress={() => {
            saveAvatarSelection(draft, companionName);
            setSaved(true);
            router.back();
          }}
        >
          <Text style={styles.saveText}>Save My Avatar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#040108', paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(16,185,129,0.15)' },
  statusText: { color: '#6ee7b7', fontSize: 11, fontWeight: '700' },
  stageCard: { backgroundColor: '#120a24', borderRadius: 24, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(168,85,247,0.25)', marginBottom: 16 },
  stageCaption: { color: '#e9d5ff', fontSize: 13, fontWeight: '700', marginTop: 8 },
  gridWrap: { gap: 12, paddingBottom: 20 },
  sectionLabel: { color: '#c084fc', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { width: '30%', padding: 10, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(168,85,247,0.2)' },
  cardActive: { borderColor: '#c084fc', backgroundColor: 'rgba(147,51,234,0.25)' },
  cardDisabled: { opacity: 0.45 },
  thumb: { width: 44, height: 44, marginBottom: 6 },
  cardLabel: { color: '#ffffff', fontSize: 10, fontWeight: '600', textAlign: 'center' },
  footerActions: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  resetButton: { paddingHorizontal: 18, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(168,85,247,0.35)', alignItems: 'center', justifyContent: 'center' },
  resetText: { color: '#e9d5ff', fontSize: 13, fontWeight: '600' },
  saveButton: { flex: 1, backgroundColor: '#7c3aed', borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  saveText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
});
