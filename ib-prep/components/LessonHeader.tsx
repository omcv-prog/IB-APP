import { Text, View } from 'react-native';
import { Heart, Timer } from 'phosphor-react-native';

type LessonHeaderProps = {
  title?: string;
  step: number;
  totalSteps: number;
  lives: number;
  elapsedSeconds?: number;
};

export function LessonHeader({
  title = 'Three-Statement Practice',
  step,
  totalSteps,
  lives,
  elapsedSeconds = 0,
}: LessonHeaderProps) {
  const mins = Math.floor(elapsedSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = Math.floor(elapsedSeconds % 60)
    .toString()
    .padStart(2, '0');

  return (
    <View className="mb-6 flex-row items-center justify-between">
      <View>
        <Text className="text-sm font-semibold uppercase tracking-wider text-accent-dark">
          {title}
        </Text>
        <Text className="mt-1 text-lg font-bold text-ink">
          Step {step} of {totalSteps}
        </Text>
      </View>
      <View className="items-end">
        <View className="mb-1 flex-row items-center space-x-1">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Heart
              key={idx}
              size={18}
              weight={idx < lives ? 'fill' : 'regular'}
              color={idx < lives ? '#e76f51' : '#cbd5f5'}
            />
          ))}
        </View>
        <View className="flex-row items-center">
          <Timer size={16} color="#2a9d8f" weight="bold" />
          <Text className="ml-1 font-medium text-slate-600">
            {mins}:{secs}
          </Text>
        </View>
      </View>
    </View>
  );
}
