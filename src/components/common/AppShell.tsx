import React, { createContext, useContext } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { palette } from '@/theme/palette';
import { SCREEN_RATIO } from '@/config/constants';

// The whole app is ONE landscape 1920x1080 pixel "game console" screen:
// a gold-bordered display centered in the window, black letterbox around it.
// EVERY screen renders inside it and must fit in one screenful (no scrolling).
const ScreenCtx = createContext({ w: 960, h: 540 });
export const useScreen = () => useContext(ScreenCtx);

// decorative gold corner brackets (machine-console feel)
function Brackets() {
  const L = 22; const T = 3; const I = 8;
  const h: any = { position: 'absolute', backgroundColor: palette.gold, width: L, height: T };
  const v: any = { position: 'absolute', backgroundColor: palette.gold, width: T, height: L };
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      <View style={[h, { left: I, top: I }]} /><View style={[v, { left: I, top: I }]} />
      <View style={[h, { right: I, top: I }]} /><View style={[v, { right: I, top: I }]} />
      <View style={[h, { left: I, bottom: I }]} /><View style={[v, { left: I, bottom: I }]} />
      <View style={[h, { right: I, bottom: I }]} /><View style={[v, { right: I, bottom: I }]} />
    </View>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  let w = Math.min(width, height * SCREEN_RATIO);
  let h = w / SCREEN_RATIO;
  if (h > height) { h = height; w = h * SCREEN_RATIO; }

  return (
    <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
      {/* console bezel */}
      <View style={{ width: w, height: h, backgroundColor: palette.ink, padding: 4, borderRadius: 4 }}>
        {/* screen */}
        <View style={{ flex: 1, backgroundColor: palette.bg, borderColor: palette.gold, borderWidth: 2, overflow: 'hidden' }}>
          <ScreenCtx.Provider value={{ w: w - 12, h: h - 12 }}>{children}</ScreenCtx.Provider>
          <Brackets />
        </View>
      </View>
    </View>
  );
}
