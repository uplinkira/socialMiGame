// App-wide constants
export const APP_NAME = '会客咪';
export const APP_VERSION = 'v1.1';

// The real device is a 1920x1080 LANDSCAPE (横屏) screen. Games render fullscreen
// at a low logical resolution (scaled up nearest-neighbor) for a pixel look.
export const PIX_W = 240; // logical px (1920 / 8)
export const PIX_H = 135; // logical px (1080 / 8)
export const SCREEN_RATIO = 16 / 9; // width / height

// Logical pixel grid (legacy square games / menus).
export const GRID = 64;
export const MAX_STAGE = 460;

// Target frames per second for the render loop.
export const TARGET_FPS = 60;
