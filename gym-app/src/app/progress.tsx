import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mascot } from '../components/Mascot';
import { Card, H1, Label, Muted } from '../components/ui';
import { C } from '../constants/theme';
import { byId } from '../data/exercises';
import { fmtDuration, fmtKg, fmtSet, records, setCount, startOfDay, volume } from '../lib/stats';
import { useStore } from '../store/store';

const fmtDate = (t: number) => new Date(t).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });

export default function Progress() {
  const { state, deleteWorkout } = useStore();
  const { history } = state;
  const unit = state.settings.unit;
  const [nowTs] = useState(Date.now);
  const rec = Object.entries(records(history)).sort((a, b) => b[1].at - a[1].at);

  // Volumen der letzten 8 Wochen
  const weekMs = 7 * 86400000;
  const thisWeek = startOfDay(nowTs) - ((new Date(nowTs).getDay() + 6) % 7) * 86400000;
  const weeks = Array.from({ length: 8 }, (_, k) => {
    const from = thisWeek - (7 - k) * weekMs;
    return history.filter((w) => w.startedAt >= from && w.startedAt < from + weekMs).reduce((a, w) => a + volume(w), 0);
  });
  const max = Math.max(1, ...weeks);

  const del = (id: string) => {
    if (Platform.OS === 'web') { if (window.confirm('Workout löschen?')) deleteWorkout(id); return; }
    Alert.alert('Workout löschen?', 'Das lässt sich nicht rückgängig machen.', [{ text: 'Abbrechen', style: 'cancel' }, { text: 'Löschen', style: 'destructive', onPress: () => deleteWorkout(id) }]);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
        <H1>Fortschritt</H1>
        {history.length === 0 ? (
          <View style={{ marginTop: 14 }}>
            <Mascot mood="shocked" size={240} line="Hier ist noch nichts. Gar nichts. Das tut weh." />
            <Muted style={{ textAlign: 'center', marginTop: 10 }}>Schließ dein erstes Training ab, dann siehst du hier Verlauf und Rekorde.</Muted>
          </View>
        ) : (
          <>
            <Card style={{ marginTop: 14 }}>
              <Label>Volumen pro Woche</Label>
              <View style={s.bars}>
                {weeks.map((v, i) => (
                  <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
                    <View style={[s.bar, { height: Math.max(4, (v / max) * 90) }, i === 7 && { backgroundColor: C.accent }]} />
                  </View>
                ))}
              </View>
              <Muted style={{ marginTop: 8 }}>Diese Woche: {fmtKg(weeks[7], unit)}</Muted>
            </Card>

            <Card style={{ marginTop: 12 }}>
              <Label>Rekorde</Label>
              {rec.slice(0, 8).map(([id, r]) => (
                <View key={id} style={s.recRow}>
                  <Text style={s.recName}>{byId(id)?.name ?? id}</Text>
                  <Text style={s.recVal}>{r.kg > 0 ? fmtSet(r, false, unit) : `${r.reps} Wdh.`}</Text>
                </View>
              ))}
            </Card>

            <Text style={[s.sec]}>Verlauf</Text>
            <View style={{ gap: 10 }}>
              {history.map((w) => (
                <Card key={w.id}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={s.wName}>{w.name}</Text>
                    <Pressable onPress={() => del(w.id)} hitSlop={10}><Text style={{ color: C.muted }}>Löschen</Text></Pressable>
                  </View>
                  <Muted>{fmtDate(w.startedAt)} · {fmtDuration((w.endedAt ?? w.startedAt) - w.startedAt)} · {setCount(w)} Sätze · {fmtKg(volume(w), unit)}</Muted>
                  <Text style={s.wEx} numberOfLines={2}>{w.exercises.map((e) => byId(e.exerciseId)?.name ?? e.exerciseId).join(' · ')}</Text>
                </Card>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  bars: { flexDirection: 'row', gap: 6, height: 96, alignItems: 'flex-end' },
  bar: { width: '100%', backgroundColor: C.card2, borderRadius: 5 },
  recRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.line },
  recName: { color: C.text, fontWeight: '800', flex: 1 },
  recVal: { color: C.accent, fontWeight: '900' },
  sec: { color: C.muted, fontSize: 12, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase', marginTop: 22, marginBottom: 10 },
  wName: { color: C.text, fontSize: 17, fontWeight: '900' },
  wEx: { color: C.muted, fontSize: 13, marginTop: 6, fontWeight: '600' },
});
