import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAvatarStudio } from './_avatarContext';
import { ExpoAvatarStage } from './_expoAvatarStage';

export default function LoginScreen() {
  const router = useRouter();
  const { avatarConfig } = useAvatarStudio();
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.brandTitle}>CEASER</Text>
          <Text style={styles.sparkleMark}>✦</Text>
        </View>
      </View>

      <View style={styles.heroSection}>
        <View style={styles.mascotWrap}>
          <ExpoAvatarStage config={avatarConfig} size={230} />
        </View>
        <Text style={styles.heading}>Hey, I'm CEASER.</Text>
        <Text style={styles.subtitle}>Your world just got a little smarter. ✦</Text>
      </View>

      {!showEmailForm ? (
        <View style={styles.actions}>
          <Pressable style={styles.googleButton}>
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </Pressable>
          <Pressable style={styles.emailButton} onPress={() => setShowEmailForm(true)}>
            <Ionicons name="mail-outline" size={18} color="#ffffff" />
            <Text style={styles.emailButtonText}>Continue with Email</Text>
          </Pressable>
          <Pressable style={styles.guestButton} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.guestButtonText}>Continue as Guest (Demo)</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.actions}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor="#9ca3af"
            style={styles.input}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor="#9ca3af"
            secureTextEntry
            style={styles.input}
          />
          <Pressable
            style={styles.emailButton}
            onPress={() => router.replace(isSignUp ? '/avatar-setup' : '/(tabs)')}
          >
            <Text style={styles.emailButtonText}>{isSignUp ? 'Create Account' : 'Sign In'}</Text>
          </Pressable>
          <Pressable onPress={() => setIsSignUp(!isSignUp)}>
            <Text style={styles.switchLink}>
              {isSignUp ? 'Already have an account? Sign In' : 'New here? Create an Account'}
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#040108', paddingHorizontal: 24, justifyContent: 'space-between', paddingBottom: 32 },
  header: { paddingTop: 12, flexDirection: 'row', alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  brandTitle: { fontSize: 20, fontWeight: '800', letterSpacing: 4, color: '#ffffff' },
  sparkleMark: { color: '#c084fc', fontSize: 14, marginTop: -4, marginLeft: 2 },
  heroSection: { alignItems: 'center', justifyContent: 'center', marginVertical: 16 },
  mascotWrap: { padding: 10, overflow: 'visible', marginBottom: 8 },
  mascotImage: { width: 240, height: 190 },
  heading: { fontSize: 28, fontWeight: '800', color: '#ffffff' },
  subtitle: { fontSize: 14, color: '#d1d5db', marginTop: 4 },
  actions: { gap: 12 },
  googleButton: { backgroundColor: '#ffffff', borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  googleButtonText: { color: '#111827', fontWeight: '700', fontSize: 14 },
  emailButton: { backgroundColor: '#7c3aed', borderRadius: 16, paddingVertical: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  emailButtonText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  guestButton: { backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderRadius: 16, paddingVertical: 12, alignItems: 'center' },
  guestButtonText: { color: '#d1d5db', fontWeight: '600', fontSize: 13 },
  input: { backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(168,85,247,0.3)', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, color: '#ffffff', fontSize: 14 },
  switchLink: { color: '#c084fc', textAlign: 'center', fontSize: 12, fontWeight: '600', marginTop: 4 },
});
