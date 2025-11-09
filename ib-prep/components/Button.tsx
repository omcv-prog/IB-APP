import { ReactNode } from 'react';
import { Pressable, Text, PressableProps, ActivityIndicator } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type ButtonProps = PressableProps & {
  label?: string;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  variant?: ButtonVariant;
  loading?: boolean;
};

const baseClasses =
  'flex-row items-center justify-center rounded-full px-5 py-3 active:opacity-80';

const variants: Record<ButtonVariant, string> = {
  primary: `${baseClasses} bg-primary`,
  secondary: `${baseClasses} bg-accent`,
  ghost: `${baseClasses} bg-transparent border border-primary`,
};

const textColors: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-primary-dark',
  ghost: 'text-primary',
};

export function Button({
  label,
  iconLeft,
  iconRight,
  variant = 'primary',
  loading,
  disabled,
  children,
  className,
  ...rest
}: ButtonProps) {
  const content = label ?? children;
  const classes = [variants[variant], className].filter(Boolean).join(' ');
  return (
    <Pressable
      className={classes}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? '#264653' : '#fff'} />
      ) : (
        <>
          {iconLeft}
          {typeof content === 'string' ? (
            <Text className={`text-base font-semibold ${textColors[variant]}`}>
              {content}
            </Text>
          ) : (
            content
          )}
          {iconRight}
        </>
      )}
    </Pressable>
  );
}
