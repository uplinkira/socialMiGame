import { palette } from '@/theme/palette';

// Shared menu — used by G7 像素餐厅 AND the无接触点单 ordering screen (M3).
// In a real deployment this comes from the restaurant config (JoyInside 知识库).
export type Dish = {
  id: number;
  name: string;
  price: number;
  color: string;
  scent: string; // 出餐时喷对应香型
};

export const MENU: Dish[] = [
  { id: 0, name: '陈皮排骨', price: 38, color: palette.red, scent: 'chenpi' },
  { id: 1, name: '招财金饺', price: 22, color: palette.gold, scent: 'citrus' },
  { id: 2, name: '玫瑰糖糕', price: 18, color: palette.purple, scent: 'rose' },
  { id: 3, name: '柑普茶', price: 15, color: palette.green, scent: 'tea' },
  { id: 4, name: '桂花酒酿', price: 20, color: palette.goldLight, scent: 'osmanthus' },
];

// G7 uses the first 3 as the 3 cooking stations.
export const STATION_DISHES = [0, 1, 2];
