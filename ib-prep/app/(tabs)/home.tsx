import { ScrollView, Text, View } from 'react-native';
import { useMemo } from 'react';
import { Flame, GraduationCap, Lightning } from 'phosphor-react-native';
import { useRouter } from 'expo-router';

import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useAppStore } from '@/lib/store';

export default function HomeScreen() {
  const router = useRouter();
  const profile = useAppStore((state) => state.profile);
  const progress = useAppStore((state) => state.progress);
  const suggestions = useAppStore((state) => state.suggestions);
  const lives = progress.lives;

  const hoursByModule = useMemo<[string, number][]>(() => {
    const entries = Object.entries(progress.hoursByModule) as [string, number][];
    if (!entries.length) {
      return [['accounting', 0]];
    }
    return entries
      .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
      .slice(0, 3);
  }, [progress.hoursByModule]);

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">
        Hi {profile?.username ?? 'there'} 👋
      </Text>
      <Text className="mt-1 text-base text-slate-600">
        Let’s keep the momentum going.
      </Text>

      <View className="mt-6 flex-row flex-wrap justify-between gap-4">
        <Card className="w-[48%]" padded>
          <View className="flex-row items-center">
            <Lightning weight="fill" size={22} color="#e9c46a" />
            <Text className="ml-2 text-sm font-medium text-slate-500">Total XP</Text>
          </View>
          <Text className="mt-3 text-2xl font-bold text-ink">
            {progress.totalXP.toLocaleString()}
          </Text>
        </Card>

        <Card className="w-[48%]" padded>
          <View className="flex-row items-center">
            <Flame weight="fill" size={22} color="#f97316" />
            <Text className="ml-2 text-sm font-medium text-slate-500">Current Streak</Text>
          </View>
          <Text className="mt-3 text-2xl font-bold text-ink">
            {progress.currentStreak} day{progress.currentStreak === 1 ? '' : 's'}
          </Text>
        </Card>
      </View>

      <Card className="mt-6" padded>
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-lg font-semibold text-ink">Daily practice</Text>
            <Text className="text-sm text-slate-500">
              Lives remaining: {lives} / 5
            </Text>
          </View>
          <GraduationCap size={28} color="#2a9d8f" weight="fill" />
        </View>
        <Button
          label="Continue three-statement practice"
          className="mt-5"
          onPress={() => router.push('/practice/income')}
        />
        </Card>

        <Card className="mt-6" padded>
          <Text className="text-lg font-semibold text-ink">Hours studied</Text>
          {hoursByModule.map(([moduleKey, hoursValue]) => {
            const label = moduleKey.replace(/-/g, ' ');
            return (
              <View key={moduleKey} className="mt-3 flex-row items-center justify-between">
                <Text className="text-base capitalize text-slate-600">{label}</Text>
                <Text className="text-base font-semibold text-ink">
                  {hoursValue.toFixed(1)}h
                </Text>
              </View>
            );
          })}
        </Card>

        <Card className="mt-6 mb-12" padded>
          <Text className="text-lg font-semibold text-ink">Suggested focus</Text>
          {suggestions.length === 0 ? (
            <Text className="mt-3 text-base text-slate-500">
              Keep logging practice to unlock personalized recommendations.
            </Text>
          ) : (
            suggestions.map((suggestion) => (
              <View
                key={suggestion}
                className="mt-3 rounded-2xl bg-surface px-4 py-3"
              >
                <Text className="text-base font-semibold capitalize text-ink">
                  {suggestion.replace(/-/g, ' ')}
                </Text>
                <Text className="mt-1 text-sm text-slate-500">
                  Accuracy trending low. Revisit this submodule to tighten mastery.
                </Text>
              </View>
            ))
          )}
        </Card>
    </ScrollView>
  );
}
