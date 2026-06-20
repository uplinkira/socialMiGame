import React, { useState } from 'react';
import { View } from 'react-native';
import { palette } from '@/theme/palette';
import { PixelText } from '@/components/pixel/PixelText';
import { PixelPanel } from '@/components/pixel/PixelPanel';
import { DwellButton } from '@/components/common/DwellButton';
import { CatScreen } from '@/components/cat/CatScreen';
import { ConsolePage } from '@/components/common/ConsolePage';
import { MENU, type Dish } from '@/games/pixelDiner/menu';
import { useOutput } from '@/output/useOutput';

function Big({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <DwellButton onSelect={onPress} style={{ backgroundColor: palette.gold, borderColor: palette.ink, borderWidth: 2, borderRadius: 8, paddingVertical: 11, paddingHorizontal: 24, overflow: 'hidden' }} focusStyle={{ borderColor: palette.white }}>
      <PixelText bold color={palette.ink} size={16}>{label}</PixelText>
    </DwellButton>
  );
}
function Mini({ label, onPress, dark }: { label: string; onPress: () => void; dark?: boolean }) {
  return (
    <DwellButton onSelect={onPress} style={{ backgroundColor: dark ? palette.panelLight : palette.gold, borderColor: palette.ink, borderWidth: 2, borderRadius: 6, paddingVertical: 6, paddingHorizontal: 13, overflow: 'hidden' }} focusStyle={{ borderColor: palette.white }}>
      <PixelText bold color={dark ? palette.cream : palette.ink} size={15}>{label}</PixelText>
    </DwellButton>
  );
}

export function OrderingScreen() {
  const out = useOutput();
  const [cart, setCart] = useState<Record<number, number>>({});
  const [placed, setPlaced] = useState(false);

  const add = (d: Dish) => { setCart((c) => ({ ...c, [d.id]: (c[d.id] ?? 0) + 1 })); out.scent(d.scent); };
  const remove = (d: Dish) => setCart((c) => { const n = { ...c }; if (n[d.id]) n[d.id]--; if (!n[d.id]) delete n[d.id]; return n; });
  const items = Object.entries(cart).map(([id, qty]) => ({ dish: MENU.find((m) => m.id === +id)!, qty }));
  const total = items.reduce((s, it) => s + it.dish.price * it.qty, 0);

  if (placed) {
    return (
      <ConsolePage title="无接触点单">
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <CatScreen width={220} mood="happy" />
          <PixelText bold color={palette.cream} size={18}>下单成功</PixelText>
          <View style={{ width: 120, height: 120, backgroundColor: palette.white, padding: 8, borderRadius: 6 }}>
            <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
              {Array.from({ length: 64 }).map((_, i) => (
                <View key={i} style={{ width: '12.5%', height: '12.5%', backgroundColor: (i * 7 + (i % 5)) % 3 === 0 ? palette.ink : palette.white }} />
              ))}
            </View>
          </View>
          <PixelText color={palette.muted} size={12}>扫码用手机付款 ¥{total}（支付不经过猫·演示）</PixelText>
          <Big label="再点一单" onPress={() => { setCart({}); setPlaced(false); }} />
        </View>
      </ConsolePage>
    );
  }

  return (
    <ConsolePage title="无接触点单" right={<PixelText color={palette.muted} size={11}>选菜喷香</PixelText>}>
      <View style={{ flex: 1, flexDirection: 'row', gap: 16 }}>
        {/* menu */}
        <View style={{ flex: 1.5, gap: 8 }}>
          {MENU.map((d) => (
            <PixelPanel key={d.id} pad={10} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 22, height: 22, borderRadius: 4, backgroundColor: d.color, borderColor: palette.ink, borderWidth: 1 }} />
                <View>
                  <PixelText bold color={palette.cream} size={15}>{d.name}</PixelText>
                  <PixelText color={d.color} size={12}>¥{d.price} · {d.scent}香</PixelText>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {cart[d.id] ? <><Mini label="−" dark onPress={() => remove(d)} /><PixelText bold color={palette.gold} size={15}>{cart[d.id]}</PixelText></> : null}
                <Mini label="＋" onPress={() => add(d)} />
              </View>
            </PixelPanel>
          ))}
        </View>
        {/* cart */}
        <PixelPanel color={palette.panelLight} style={{ flex: 1, gap: 8 }}>
          <PixelText bold color={palette.cream} size={14}>订单</PixelText>
          <View style={{ flex: 1, gap: 4 }}>
            {items.length === 0 ? <PixelText color={palette.muted} size={12}>还没点菜～</PixelText> :
              items.map((it) => (
                <View key={it.dish.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <PixelText color={palette.cream} size={13}>{it.dish.name} ×{it.qty}</PixelText>
                  <PixelText color={palette.gold} size={13}>¥{it.dish.price * it.qty}</PixelText>
                </View>
              ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <PixelText bold color={palette.gold} size={16}>合计 ¥{total}</PixelText>
            <Big label="下单" onPress={() => items.length && setPlaced(true)} />
          </View>
        </PixelPanel>
      </View>
    </ConsolePage>
  );
}
