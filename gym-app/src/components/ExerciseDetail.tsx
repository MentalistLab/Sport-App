import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { C } from '../constants/theme';
import { Exercise } from '../data/exercises';
import { est1rm, fmtSet, records, recentSessions } from '../lib/stats';
import { toUnit, Unit } from '../lib/units';
import { Workout } from '../store/types';
import { Btn, Card, Label, Muted } from './ui';

const fmtDate = (t: number) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' });

export function ExerciseDetail({ exercise, history, unit, canAdd, onAdd, onClose }: {
  exercise: Exercise | null; history: Workout[]; unit: Unit; canAdd: boolean; onAdd: () => void; onClose: () => void;
}) {
  if (!exercise) return null;
  const rec = records(history)[exercise.id];
  const sessions = recentSessions(history, exercise.id, 5);
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: 48 }}>
        <View style={s.head}>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{exercise.name}</Text>
            <Muted>{exercise.group} · {exercise.kind}{exercise.timed ? ' · Zeit' : ''}</Muted>
          </View>
          <Btn label="Schließen" kind="ghost" small onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
          <Card>
            <Label>Persönlicher Rekord</Label>
            {rec ? (
              <>
                <Text style={s.big}>{fmtSet(rec, exercise.timed, unit)}</Text>
                {rec.kg > 0 && <Muted style={{ marginTop: 4 }}>Geschätztes 1RM: {Math.round(toUnit(est1rm(rec.kg, rec.reps), unit))} {unit} · {fmtDate(rec.at)}</Muted>}
              </>
            ) : <Muted>Noch kein Eintrag. Trag den ersten Satz ein.</Muted>}
          </Card>
          <Card>
            <Label>Letzte Einheiten</Label>
            {sessions.length === 0 && <Muted>Noch nicht trainiert.</Muted>}
            {sessions.map((x) => (
              <View key={x.at} style={s.sess}>
                <Text style={s.date}>{fmtDate(x.at)}</Text>
                <Text style={s.sets}>{x.sets.map((v) => fmtSet(v, exercise.timed, unit)).join('  ·  ')}</Text>
              </View>
            ))}
          </Card>
          {canAdd && <Btn label="Zum laufenden Training hinzufügen" onPress={onAdd} />}
        </ScrollView>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  title: { color: C.text, fontSize: 22, fontWeight: '900' },
  big: { color: C.accent, fontSize: 28, fontWeight: '900' },
  sess: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  date: { color: C.muted, fontSize: 12, fontWeight: '800' },
  sets: { color: C.text, fontSize: 14, fontWeight: '700', marginTop: 3, lineHeight: 20 },
});
