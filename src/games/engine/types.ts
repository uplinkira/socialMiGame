export type GameStatus = 'intro' | 'playing' | 'over';

export type GameResult = {
  score: number;
  detail?: string;
};
