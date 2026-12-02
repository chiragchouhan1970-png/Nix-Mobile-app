import React from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAvatarStudio } from '../_avatarContext';
import { ExpoAvatarStage } from '../_expoAvatarStage';

export default function HomeScreen() {
  const router = useRouter();
  const { avatarConfig } = useAvatarStudio();
  const isDark = true;

  return (
    <SafeAreaView style={[styles.container, isDark && styles.darkContainer]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.brandTitle}>CEASER</Text>
          <Text style={styles.sparkleMark}>✦</Text>
        </View>
        <Pressable style={styles.bellButton}>
          <Feather name="bell" size={20} color={isDark ? '#e5e7eb' : '#1f2937'} />
          <View style={styles.badgeDot} />
        </Pressable>
      </View>

      {/* Connected Pill */}
      <View style={styles.statusPill}>
        <View style={styles.greenDot} />
        <Text style={styles.statusText}>Demo Sync</Text>
        <Text style={styles.statusDivider}>|</Text>
        <Text style={styles.batteryText}>92%</Text>
        <Ionicons name="battery-charging" size={16} color="#c084fc" />
      </View>

      {/* Greeting */}
      <View style={styles.greetingSection}>
        <Text style={styles.greetingHeading}>Hey there.</Text>
        <View style={styles.greetingSubRow}>
          <Text style={styles.greetingSubtitle}>Welcome back. Missed a few interesting things?</Text>
          <Text style={styles.purpleSparkle}>✦</Text>
        </View>
      </View>

      {/* Mascot Hero synced with shared Avatar Studio configuration */}
      <View style={styles.mascotContainer}>
        <ExpoAvatarStage config={avatarConfig} size={250} />
      </View>

      {/* Voice Assistant Mic Button */}
      <View style={styles.voiceSection}>
        <Pressable
          onPress={() => router.push('/assistant')}
          style={styles.voiceButton}
        >
          <Ionicons name="mic" size={28} color="#e9d5ff" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#040108',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    paddingBottom: 90,
  },
  darkContainer: {
    backgroundColor: '#040108',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 4,
    color: '#ffffff',
  },
  sparkleMark: {
    color: '#c084fc',
    fontSize: 14,
    marginTop: -4,
    marginLeft: 2,
  },
  bellButton: {
    position: 'relative',
    padding: 6,
  },
  badgeDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#a855f7',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    marginRight: 6,
  },
  statusText: {
    color: '#e5e7eb',
    fontSize: 11,
    fontWeight: '500',
  },
  statusDivider: {
    color: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 8,
    fontSize: 10,
  },
  batteryText: {
    color: '#c084fc',
    fontSize: 11,
    fontWeight: '700',
    marginRight: 4,
  },
  greetingSection: {
    marginTop: 12,
  },
  greetingHeading: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
  },
  greetingSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  greetingSubtitle: {
    fontSize: 15,
    color: '#d1d5db',
    fontWeight: '500',
  },
  purpleSparkle: {
    color: '#c084fc',
    marginLeft: 4,
    fontSize: 14,
  },
  mascotContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    padding: 12,
    marginVertical: 8,
    overflow: 'visible',
  },
  mascotImage: {
    width: 260,
    height: 220,
  },
  voiceSection: {
    alignItems: 'center',
    marginVertical: 8,
  },
  voiceButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1f1338',
    borderWidth: 2,
    borderColor: 'rgba(168, 85, 247, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 18,
    elevation: 8,
  },
});
