import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExerciseDetail } from '../components/ExerciseDetail';
import { ExerciseList } from '../components/ExercisePicker';
import { H1, Muted } from '../components/ui';
import { C } from '../constants/theme';
import { EXERCISES, Exercise } from '../data/exercises';
import { records } from '../lib/stats';
import { useStore } from '../store/store';

export default function Exercises() {
  const { state, addExercise } = useStore();
  const [sel, setSel] = useState<Exercise | null>(null);
  const n = Object.keys(records(state.history)).length;
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ExerciseList
        onPick={setSel}
        header={
          <View>
            <H1>Übungen</H1>
            <Muted>{EXERCISES.length} Übungen · Kraft und Calisthenics</Muted>
            {n > 0 && <Text style={{ color: C.accent, fontWeight: '800', marginTop: 6 }}>Du hast Rekorde in {n} {n === 1 ? 'Übung' : 'Übungen'}.</Text>}
          </View>
        }
      />
      <ExerciseDetail
        exercise={sel}
        history={state.history}
        unit={state.settings.unit}
        canAdd={!!state.active}
        onAdd={() => { if (sel) addExercise(sel.id); setSel(null); }}
        onClose={() => setSel(null)}
      />
    </SafeAreaView>
  );
}
