import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useAvatarStudio } from './_avatarContext';
import { ExpoAvatarStage } from './_expoAvatarStage';

export default function AvatarSetupScreen() {
  const router = useRouter();
  const { avatarConfig, setCompanionName: saveCompanionName } = useAvatarStudio();
  const [companionName, setCompanionName] = useState('CEASER');
  const [appearance, setAppearance] = useState<'Classic Lavender' | 'Cosmic Violet' | 'Prism Aura'>('Classic Lavender');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.brandTitle}>CEASER ✦</Text>
        <Pressable onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      <View style={styles.preview}>
        <View style={styles.mascotWrap}>
          <ExpoAvatarStage config={avatarConfig} size={190} />
        </View>
        <Text style={styles.heading}>Personalize Your Companion</Text>
        <Text style={styles.subtitle}>{companionName || 'CEASER'} • {appearance}</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>COMPANION NAME</Text>
        <TextInput
          value={companionName}
          onChangeText={setCompanionName}
          placeholder="CEASER"
          placeholderTextColor="#9ca3af"
          style={styles.input}
        />

        <Text style={styles.label}>AVATAR APPEARANCE</Text>
        <View style={styles.row}>
          {(['Classic Lavender', 'Cosmic Violet', 'Prism Aura'] as const).map((item) => (
            <Pressable
              key={item}
              onPress={() => setAppearance(item)}
              style={[styles.chip, appearance === item && styles.chipActive]}
            >
              <Text style={styles.chipText}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={styles.saveButton}
          onPress={() => {
            saveCompanionName(companionName);
            router.replace('/(tabs)');
          }}
        >
          <Text style={styles.saveButtonText}>Save & Meet CEASER</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#040108', paddingHorizontal: 24, justifyContent: 'space-between', paddingBottom: 32 },
  header: { paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandTitle: { fontSize: 18, fontWeight: '800', letterSpacing: 3, color: '#ffffff' },
  skipText: { color: '#d1d5db', fontSize: 13, fontWeight: '600' },
  preview: { alignItems: 'center', marginVertical: 8 },
  mascotWrap: { padding: 8, overflow: 'visible' },
  mascotImage: { width: 190, height: 150 },
  heading: { fontSize: 22, fontWeight: '800', color: '#ffffff', marginTop: 8 },
  subtitle: { fontSize: 12, color: '#c084fc', marginTop: 4, fontWeight: '600' },
  form: { gap: 12 },
  label: { fontSize: 11, fontWeight: '700', color: '#c084fc', letterSpacing: 1 },
  input: { backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(168,85,247,0.3)', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: '#ffffff', fontSize: 14 },
  row: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
  chipActive: { backgroundColor: '#7c3aed', borderColor: '#c084fc' },
  chipText: { color: '#ffffff', fontSize: 11, fontWeight: '600' },
  saveButton: { backgroundColor: '#7c3aed', borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  saveButtonText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
});
