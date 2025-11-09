import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { CheckCircle } from 'phosphor-react-native';

type CheckFlashProps = {
  show: boolean;
  message?: string;
};

export function CheckFlash({ show, message = 'Nice job!' }: CheckFlashProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!show) {
      return;
    }
    Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.delay(400),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [show, opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      className="absolute inset-0 items-center justify-center"
      style={{ opacity }}
    >
      <View className="flex-row items-center rounded-full bg-primary/90 px-4 py-2">
        <CheckCircle size={24} color="#fff" weight="fill" />
        <Text className="ml-2 text-lg font-semibold text-white">{message}</Text>
      </View>
    </Animated.View>
  );
}
