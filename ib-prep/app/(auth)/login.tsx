import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link, useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useAppStore } from '@/lib/store';

export default function LoginScreen() {
  const router = useRouter();
  const signIn = useAppStore((state) => state.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    const result = await signIn(email.trim(), password);
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? 'Unable to sign in. Try again.');
      return;
    }
    router.replace('/(tabs)/home');
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-surface px-6 pt-20"
      behavior={Platform.select({ ios: 'padding', android: undefined })}
    >
      <Text className="text-3xl font-bold text-ink">Welcome back</Text>
      <Text className="mt-2 text-base text-slate-600">
        Log in to continue your IB Prep streak.
      </Text>

      <Card className="mt-8">
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Email
        </Text>
        <TextInput
          className="mt-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="you@example.com"
        />

        <Text className="mt-5 text-sm font-semibold uppercase tracking-wider text-slate-500">
          Password
        </Text>
        <TextInput
          className="mt-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
        />

        {error ? <Text className="mt-4 text-sm text-red-500">{error}</Text> : null}

        <Button
          label="Log in"
          className="mt-6"
          onPress={handleSubmit}
          loading={loading}
          disabled={!email || !password}
        />
      </Card>

      <View className="mt-6 flex-row justify-center">
        <Text className="text-base text-slate-600">No account yet? </Text>
        <Link href="/(auth)/signup" className="text-base font-semibold text-primary">
          Sign up
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}
