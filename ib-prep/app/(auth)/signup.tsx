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

export default function SignupScreen() {
  const router = useRouter();
  const signUp = useAppStore((state) => state.signUp);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    const result = await signUp(email.trim(), password, username.trim());
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? 'Unable to sign up. Try again.');
      return;
    }
    router.replace('/(tabs)/home');
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-surface px-6 pt-20"
      behavior={Platform.select({ ios: 'padding', android: undefined })}
    >
      <Text className="text-3xl font-bold text-ink">Create your account</Text>
      <Text className="mt-2 text-base text-slate-600">
        Jump into the IB Prep roadmap and start earning XP.
      </Text>

      <Card className="mt-8">
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Username
        </Text>
        <TextInput
          className="mt-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="ib-ace"
        />

        <Text className="mt-5 text-sm font-semibold uppercase tracking-wider text-slate-500">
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
          placeholder="At least 8 characters"
        />

        {error ? <Text className="mt-4 text-sm text-red-500">{error}</Text> : null}

        <Button
          label="Create account"
          className="mt-6"
          onPress={handleSubmit}
          loading={loading}
          disabled={!email || !password || !username}
        />
      </Card>

      <View className="mt-6 flex-row justify-center">
        <Text className="text-base text-slate-600">Already have an account? </Text>
        <Link href="/(auth)/login" className="text-base font-semibold text-primary">
          Log in
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}
