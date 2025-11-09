import { ReactNode } from 'react';
import { View, ViewProps } from 'react-native';

type CardProps = ViewProps & {
  children: ReactNode;
  padded?: boolean;
};

export function Card({
  children,
  style,
  padded = true,
  className,
  ...rest
}: CardProps) {
  const paddingClass = padded ? 'p-5' : '';
  const composedClassName = [
    'rounded-3xl bg-white shadow-card',
    paddingClass,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <View
      {...rest}
      className={composedClassName}
      style={style}
    >
      {children}
    </View>
  );
}
