import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ShieldCheck, SignOut } from 'phosphor-react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { BADGE_DEFINITIONS } from '@/lib/gamification';
import { useAppStore } from '@/lib/store';

export default function ProfileScreen() {
  const router = useRouter();
  const profile = useAppStore((state) => state.profile);
  const progress = useAppStore((state) => state.progress);
  const signOut = useAppStore((state) => state.signOut);

  const badges = useMemo(() => {
    if (progress.badges.length === 0) {
      return [];
    }
    return progress.badges
      .map((id) => BADGE_DEFINITIONS[id] ?? null)
      .filter(Boolean);
  }, [progress.badges]);

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">Profile</Text>
      <Text className="mt-1 text-base text-slate-600">
        Track your journey and manage your account.
      </Text>

      <Card className="mt-6" padded>
        <Text className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Account
        </Text>
        <Text className="mt-3 text-lg font-semibold text-ink">
          {profile?.username ?? 'IB Prep Learner'}
        </Text>
        <Text className="text-sm text-slate-500">{profile?.email ?? 'No email saved'}</Text>
        <View className="mt-4 flex-row items-center space-x-6">
          <View>
            <Text className="text-xs uppercase tracking-wider text-slate-400">
              Total XP
            </Text>
            <Text className="mt-1 text-lg font-semibold text-ink">
              {progress.totalXP.toLocaleString()}
            </Text>
          </View>
          <View>
            <Text className="text-xs uppercase tracking-wider text-slate-400">
              Streak
            </Text>
            <Text className="mt-1 text-lg font-semibold text-ink">
              {progress.currentStreak} day{progress.currentStreak === 1 ? '' : 's'}
            </Text>
          </View>
        </View>
      </Card>

      <Card className="mt-6" padded>
        <View className="flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-ink">Badges</Text>
          <ShieldCheck size={26} color="#2a9d8f" weight="bold" />
        </View>
        {badges.length === 0 ? (
          <Text className="mt-3 text-base text-slate-500">
            Complete lessons and streaks to earn your first badge.
          </Text>
        ) : (
          badges.map((badge) => (
            <View key={badge!.id} className="mt-4 rounded-2xl bg-surface px-4 py-3">
              <Text className="text-base font-semibold text-ink">{badge!.title}</Text>
              <Text className="mt-1 text-sm text-slate-500">{badge!.description}</Text>
            </View>
          ))
        )}
      </Card>

      <Button
        label="Sign out"
        variant="ghost"
        className="mt-8 mb-16 flex-row items-center justify-center space-x-2"
        onPress={handleSignOut}
        iconLeft={<SignOut size={20} color="#e76f51" weight="bold" />}
      />
    </ScrollView>
  );
}
