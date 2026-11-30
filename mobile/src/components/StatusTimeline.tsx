import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { FadeInLeft } from 'react-native-reanimated';
import { Text } from '@/components/ui/Text';
import { dateTime, pretty } from '@/lib/format';
import type { StatusEvent } from '@/lib/types';
import { useTheme } from '@/theme';

const FLOW = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

/** Shows the full delivery journey; finished steps are filled, upcoming ones are hollow. */
export function StatusTimeline({ status, history }: { status: string; history: StatusEvent[] }) {
  const t = useTheme();
  if (status === 'CANCELLED' || status === 'PAYMENT_FAILED' || status === 'PAYMENT_PENDING') {
    return (
      <View style={{ gap: 14 }}>
        {history.map((ev, i) => (
          <Row key={i} done label={pretty(ev.status)} note={ev.note} at={ev.at} last={i === history.length - 1} danger={ev.status === 'CANCELLED'} />
        ))}
      </View>
    );
  }
  const reached = FLOW.indexOf(status);
  return (
    <View>
      {FLOW.map((step, i) => {
        const ev = history.find((h) => h.status === step);
        return (
          <Animated.View key={step} entering={FadeInLeft.delay(i * 60)}>
            <Row done={i <= reached} current={i === reached} label={pretty(step)} note={ev?.note} at={ev?.at} last={i === FLOW.length - 1} />
          </Animated.View>
        );
      })}
    </View>
  );

  function Row({ done, current, label, note, at, last, danger }: { done: boolean; current?: boolean; label: string; note?: string; at?: unknown; last: boolean; danger?: boolean }) {
    const color = danger ? t.danger : t.primary;
    return (
      <View style={{ flexDirection: 'row', gap: 14 }}>
        <View style={{ alignItems: 'center' }}>
          <View style={{
            width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
            backgroundColor: done ? color : t.surface, borderWidth: 2, borderColor: done ? color : t.border,
            transform: [{ scale: current ? 1.1 : 1 }],
          }}>
            {done && <Check size={14} color="#fff" strokeWidth={3} />}
          </View>
          {!last && <View style={{ width: 2, flex: 1, minHeight: 26, backgroundColor: done ? color : t.border }} />}
        </View>
        <View style={{ flex: 1, paddingBottom: 18 }}>
          <Text variant="bodyStrong" color={done ? t.text : t.textSubtle}>{label}</Text>
          {!!note && done && <Text variant="small" muted>{note}</Text>}
          {!!at && <Text variant="caption" subtle>{dateTime(at)}</Text>}
        </View>
      </View>
    );
  }
}
