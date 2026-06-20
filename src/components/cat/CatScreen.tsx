import React from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import { palette } from '@/theme/palette';

// The REAL 招气咪 face = warm-white LED dot-matrix expressions on black
// (the actual machine display, from gameCat/emoji_zhaoqimi). We show them inside
// a black "screen" panel — i.e. the cat showing its expression.
export type Mood = 'calm' | 'happy' | 'cool' | 'hmm' | 'wow' | 'win';

const IMAGES = {
  calm: require('../../../assets/emoji/zhaoqimi-calm.jpg'),
  happy: require('../../../assets/emoji/zhaoqimi-happy.jpg'),
  cool: require('../../../assets/emoji/zhaoqimi-cool.jpg'),
  hmm: require('../../../assets/emoji/zhaoqimi-hmm.jpg'),
};

// warm the browser cache at startup so faces show instantly on every screen.
// resolveAssetSource doesn't exist on react-native-web, so feature-detect & guard.
export function preloadCatImages() {
  try {
    const resolve = (Image as any).resolveAssetSource as undefined | ((s: any) => { uri?: string });
    Object.values(IMAGES).forEach((src: any) => {
      const uri = typeof src === 'string' ? src
        : typeof resolve === 'function' ? resolve(src)?.uri
          : (src && typeof src === 'object' ? src.uri : undefined);
      if (typeof uri === 'string' && typeof Image.prefetch === 'function') Image.prefetch(uri).catch(() => {});
    });
  } catch {
    // best-effort only; images still load on demand
  }
}

// map the 6 logical moods onto the 4 real expressions
const MOOD_IMG: Record<Mood, keyof typeof IMAGES> = {
  calm: 'calm',
  happy: 'happy',
  cool: 'cool',
  hmm: 'hmm',
  wow: 'cool',
  win: 'happy',
};

export function CatScreen({ width = 220, mood = 'happy', style }: { width?: number; mood?: Mood; style?: ViewStyle }) {
  const height = Math.round((width * 2) / 3); // source images are 3:2 landscape
  return (
    <View
      style={[
        {
          width,
          height,
          backgroundColor: '#000',
          borderRadius: 12,
          borderColor: palette.goldDeep,
          borderWidth: 2,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Image source={IMAGES[MOOD_IMG[mood]]} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
    </View>
  );
}

// Full-screen LED expression (the machine showing its whole face). Optional dim scrim.
export function CatFull({ mood = 'happy', dim = 0 }: { mood?: Mood; dim?: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }]}>
      <Image source={IMAGES[MOOD_IMG[mood]]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
      {dim > 0 ? <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0,0,0,${dim})` }]} /> : null}
    </View>
  );
}
