export type Hand = 'rock' | 'paper' | 'scissors';
export type RpsOutcome = 'win' | 'lose' | 'draw';

export const HAND_CN: Record<Hand, string> = { rock: '石头', paper: '布', scissors: '剪刀' };

const BEATS: Record<Hand, Hand> = { rock: 'scissors', paper: 'rock', scissors: 'paper' };

export function judge(player: Hand, cat: Hand): RpsOutcome {
  if (player === cat) return 'draw';
  return BEATS[player] === cat ? 'win' : 'lose';
}

// Cat picks fairly & is LOCKED before the player reveals (PRD 公平性: 先锁定后揭示).
export function catPick(rand: () => number = Math.random): Hand {
  const hands: Hand[] = ['rock', 'paper', 'scissors'];
  return hands[Math.floor(rand() * 3) % 3];
}
