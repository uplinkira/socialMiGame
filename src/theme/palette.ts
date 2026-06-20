// 吉利配色 (见 gameCat/dev/res-吉利配色调研): 漆红黑底 + 金 + 中国红 + 翡翠绿
export const palette = {
  gold: '#F5C542',
  goldDeep: '#D89A2A',
  goldLight: '#FFE49A',
  red: '#E23B2E',
  redDeep: '#A81F1B',
  cream: '#FFF4DE',
  ink: '#2A1316',
  inkSoft: '#4A2A2E',
  bg: '#210E13',
  panel: '#33181E',
  panelLight: '#43222A',
  line: '#5A2F37',
  green: '#36B06A', // 翡翠 jade
  blue: '#2FA6A6', // teal
  purple: '#A45FE0',
  white: '#FFFFFF',
  muted: '#B08D88',
  shadow: 'rgba(0,0,0,0.5)',
} as const;

export type PaletteKey = keyof typeof palette;
