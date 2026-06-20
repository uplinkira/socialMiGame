import React from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import { palette } from '@/theme/palette';
import { radius } from '@/theme/layout';
import { PixelText } from './PixelText';

type Props = {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  small?: boolean;
  wide?: boolean;
  style?: ViewStyle;
};

export function PixelButton({
  label,
  onPress,
  color = palette.gold,
  textColor = palette.ink,
  small,
  wide,
  style,
}: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }, style]}>
      <View
        style={{
          backgroundColor: color,
          borderColor: palette.ink,
          borderWidth: 2,
          borderRadius: radius.sm,
          paddingVertical: small ? 7 : 12,
          paddingHorizontal: small ? 12 : 20,
          alignItems: 'center',
          alignSelf: wide ? 'stretch' : 'flex-start',
        }}
      >
        <PixelText bold color={textColor} size={small ? 13 : 16}>
          {label}
        </PixelText>
      </View>
    </Pressable>
  );
}
