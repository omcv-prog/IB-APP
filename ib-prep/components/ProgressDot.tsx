import { View } from 'react-native';

type ProgressDotProps = {
  achieved: boolean;
  highlighted?: boolean;
};

export function ProgressDot({ achieved, highlighted }: ProgressDotProps) {
  return (
    <View
      className={`h-3 w-3 rounded-full ${
        achieved ? 'bg-primary-light' : 'bg-slate-300'
      } ${highlighted ? 'scale-125 bg-accent' : ''}`}
    />
  );
}
