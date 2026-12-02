import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { AvatarProvider } from './_avatarContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AvatarProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="avatar-setup" options={{ headerShown: false }} />
          <Stack.Screen name="avatar-studio" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="capture-modal" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="translate-modal" options={{ presentation: 'modal' }} />
        </Stack>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      </ThemeProvider>
    </AvatarProvider>
  );
}
