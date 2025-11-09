import { useState } from 'react';
import { Modal, Text, View } from 'react-native';

import { Button } from './Button';

type AdLifeModalProps = {
  visible: boolean;
  onClose: () => void;
  onWatchAd: () => Promise<void>;
};

export function AdLifeModal({ visible, onClose, onWatchAd }: AdLifeModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleWatch = async () => {
    setLoading(true);
    setError(null);
    try {
      await onWatchAd();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load rewarded ad. Try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 items-center justify-center bg-black/50 px-6">
        <View className="w-full rounded-3xl bg-white p-6">
          <Text className="text-center text-2xl font-semibold text-ink">
            You’re out of lives!
          </Text>
          <Text className="mt-3 text-center text-base text-slate-600">
            Watch a short rewarded ad to earn one more life and keep practicing.
          </Text>
          {error ? (
            <Text className="mt-4 text-center text-sm text-red-500">{error}</Text>
          ) : null}
          <View className="mt-6 space-y-3">
            <Button
              label={loading ? 'Loading...' : 'Watch rewarded ad'}
              onPress={handleWatch}
              disabled={loading}
            />
            <Button
              label="Not now"
              variant="ghost"
              onPress={onClose}
              disabled={loading}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
