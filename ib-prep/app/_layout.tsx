import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';

import { useAppStore } from '@/lib/store';

export default function RootLayout() {
  const bootstrap = useAppStore((state) => state.bootstrap);
  const hydrationReady = useAppStore((state) => state.hydrationReady);
  const session = useAppStore((state) => state.session);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (!hydrationReady) {
      return;
    }
    const inAuthGroup = segments[0] === '(auth)';
    if (!session && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)/home');
    }
  }, [hydrationReady, session, segments, router]);

  if (!hydrationReady) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <ActivityIndicator size="large" color="#2a9d8f" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="practice" />
      <Stack.Screen name="admin" />
    </Stack>
  );
}
