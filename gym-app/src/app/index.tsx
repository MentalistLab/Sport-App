import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mascot } from '../components/Mascot';
import { Btn, Card, H1, Muted } from '../components/ui';
import { C } from '../constants/theme';
import { homeMood } from '../lib/moodLogic';
import { level, streak, weekDots, xpOf } from '../lib/stats';
import { useStore } from '../store/store';

const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

export default function Home() {
  const { state } = useStore();
  const { history, active } = state;
  const st = streak(history);
  const xp = xpOf(history);
  const lv = level(xp);
  const dots = weekDots(history);
  const mood = active ? 'drink' : homeMood(history);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={s.pad}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <H1>{state.settings.name ? `Hey, ${state.settings.name}` : 'Hantel'}</H1>
            <Muted>Dein Trainingspartner aus Eisen</Muted>
          </View>
          <Pressable onPress={() => router.push('/settings')} accessibilityLabel="Einstellungen" hitSlop={10} style={s.gear}>
            <Text style={{ fontSize: 20 }}>⚙️</Text>
          </Pressable>
        </View>

        <View style={{ marginTop: 14 }}>
          <Mascot mood={mood} size={270} line={active ? 'Trinkpause? Dein Workout läuft noch.' : undefined} />
        </View>

        <Btn
          label={active ? 'Training fortsetzen' : 'Training starten'}
          onPress={() => router.navigate('/workout')}
          style={{ marginTop: 14 }}
        />

        <View style={s.row}>
          <Card style={s.stat}>
            <Text style={s.big}>🔥 {st}</Text>
            <Muted>{st === 1 ? 'Tag Streak' : 'Tage Streak'}</Muted>
          </Card>
          <Card style={s.stat}>
            <Text style={s.big}>{history.length}</Text>
            <Muted>Workouts gesamt</Muted>
          </Card>
        </View>

        <Card style={{ marginTop: 12 }}>
          <Text style={s.cardTitle}>Diese Woche</Text>
          <View style={[s.row, { marginTop: 10, justifyContent: 'space-between' }]}>
            {dots.map((d, i) => (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <View style={[s.dot, d.done && { backgroundColor: C.accent, borderColor: C.accent }, d.today && !d.done && { borderColor: C.text }]}>
                  {d.done && <Text style={{ color: C.accentText, fontWeight: '900' }}>✓</Text>}
                </View>
                <Text style={{ color: d.today ? C.text : C.muted, fontWeight: '800', fontSize: 12 }}>{DAYS[i]}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <View style={[s.row, { justifyContent: 'space-between' }]}>
            <Text style={s.cardTitle}>Level {lv.lv}</Text>
            <Muted>{lv.into} / {lv.need} XP</Muted>
          </View>
          <View style={s.bar}><View style={[s.fill, { width: `${Math.min(100, (lv.into / lv.need) * 100)}%` }]} /></View>
          <Muted style={{ marginTop: 8 }}>50 XP pro Workout, +5 XP pro Satz.</Muted>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  gear: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  pad: { padding: 16, paddingBottom: 30 },
  row: { flexDirection: 'row', gap: 12, marginTop: 12 },
  stat: { flex: 1 },
  big: { color: C.text, fontSize: 28, fontWeight: '900', marginBottom: 2 },
  cardTitle: { color: C.text, fontSize: 16, fontWeight: '900' },
  dot: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  bar: { height: 12, borderRadius: 6, backgroundColor: C.card2, marginTop: 10, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: C.accent, borderRadius: 6 },
});
