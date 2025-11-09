import { ReactNode, useEffect, useRef } from 'react';
import { Animated, ViewProps } from 'react-native';

type ShakeViewProps = ViewProps & {
  children: ReactNode;
  trigger: number;
  intensity?: number;
};

export function ShakeView({
  children,
  trigger,
  intensity = 8,
  style,
  ...rest
}: ShakeViewProps) {
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(translateX, {
        toValue: intensity,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: -intensity,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: intensity / 2,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 0,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [trigger, intensity, translateX]);

  return (
    <Animated.View
      {...rest}
      style={[style, { transform: [{ translateX }] }]}
    >
      {children}
    </Animated.View>
  );
}
