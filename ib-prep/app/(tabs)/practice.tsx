import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Lightning } from 'phosphor-react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { AdLifeModal } from '@/components/AdLifeModal';
import { useAppStore } from '@/lib/store';

export default function PracticeEntryScreen() {
  const router = useRouter();
  const startPractice = useAppStore((state) => state.startPractice);
  const lives = useAppStore((state) => state.progress.lives);
  const restoreLife = useAppStore((state) => state.restoreLife);
  const [modalVisible, setModalVisible] = useState(false);

  const handleStart = (mode: 'easy' | 'hard') => {
    if (lives <= 0) {
      setModalVisible(true);
      return;
    }
    startPractice(mode);
    router.push('/practice/income');
  };

  const handleWatchAd = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    restoreLife(1);
    setModalVisible(false);
  };

  return (
    <ScrollView className="flex-1 bg-surface px-5 pt-14">
      <Text className="text-2xl font-bold text-ink">Three-statement practice</Text>
      <Text className="mt-1 text-base text-slate-600">
        Work through the statements step-by-step and keep the streak alive.
      </Text>

      <Card className="mt-6" padded>
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-4">
            <Text className="text-lg font-semibold text-ink">Easy mode</Text>
            <Text className="mt-1 text-sm text-slate-500">
              Single driver changes with guided hints and auto-calculated checks.
            </Text>
          </View>
          <Lightning size={28} color="#2a9d8f" weight="bold" />
        </View>
        <Button
          label="Start easy session"
          className="mt-5"
          onPress={() => handleStart('easy')}
        />
      </Card>

      <Card className="mt-6 mb-12" padded>
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-4">
            <Text className="text-lg font-semibold text-ink">Hard mode</Text>
            <Text className="mt-1 text-sm text-slate-500">
              Multi-step prompts, tighter tolerance, and fewer hints.
            </Text>
          </View>
          <Lightning size={28} color="#e76f51" weight="bold" />
        </View>
        <Button
          label="Start hard session"
          className="mt-5"
          variant="secondary"
          onPress={() => handleStart('hard')}
        />
        <Text className="mt-3 text-xs uppercase tracking-wider text-slate-400">
          Lives remaining: {lives} / 5
        </Text>
      </Card>

      <AdLifeModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onWatchAd={handleWatchAd}
      />
    </ScrollView>
  );
}
