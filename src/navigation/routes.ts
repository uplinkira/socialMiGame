// Lightweight screen registry. We use a tiny zustand-based router (see state/store)
// instead of a nav library — most robust on web for this demo.
export type ScreenName =
  | 'home'
  | 'hub'
  | 'dev'
  | 'leaderboard'
  | 'settings'
  | 'tabletop'
  | 'ordering'
  // games
  | 'game:catchFortune'
  | 'game:luckyRps'
  | 'game:blowBubbles'
  | 'game:luckyBeat'
  | 'game:shoutBoom'
  | 'game:faceMatch'
  | 'game:pixelDiner';

export type Route = { name: ScreenName; params?: Record<string, unknown> };
