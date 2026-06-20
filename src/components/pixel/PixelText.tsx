import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { typography } from '@/theme/typography';
import { palette } from '@/theme/palette';

type Props = TextProps & {
  size?: number;
  color?: string;
  bold?: boolean;
  spacing?: number;
  style?: TextStyle | TextStyle[];
};

export function PixelText({
  size = typography.body,
  color = palette.cream,
  bold,
  spacing = 0.5,
  style,
  children,
  ...rest
}: Props) {
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: typography.family,
          fontSize: size,
          color,
          fontWeight: bold ? '700' : '400',
          letterSpacing: spacing,
        },
        style as TextStyle,
      ]}
    >
      {children}
    </Text>
  );
}
