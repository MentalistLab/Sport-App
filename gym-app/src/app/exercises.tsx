import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseList } from '../components/ExercisePicker';
import { H1, Muted } from '../components/ui';
import { EXERCISES } from '../data/exercises';
import { fmtKg, records } from '../lib/stats';
import { useStore } from '../store/store';
import { C } from '../constants/theme';

export default function Exercises() {
  const { state } = useStore();
  const rec = records(state.history);
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ExerciseList
        onPick={() => {}}
        header={
          <View>
            <H1>Übungen</H1>
            <Muted>{EXERCISES.length} Übungen · Kraft und Calisthenics</Muted>
            {Object.keys(rec).length > 0 && (
              <Text style={{ color: C.accent, fontWeight: '800', marginTop: 6 }}>
                Du hast schon {Object.keys(rec).length} Rekorde erarbeitet. Gesamtvolumen: {fmtKg(state.history.reduce((a, w) => a + w.exercises.reduce((b, e) => b + e.sets.reduce((c, x) => c + x.kg * x.reps, 0), 0), 0))}
              </Text>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}
