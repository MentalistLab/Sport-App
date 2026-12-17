import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { C, R } from '../constants/theme';
import { byId } from '../data/exercises';
import { Routine } from '../store/types';
import { ExercisePicker } from './ExercisePicker';
import { Btn } from './ui';

/** Anlegen und Bearbeiten einer Routine. `initial` null = neue Routine. */
export function RoutineEditor({ visible, initial, onClose, onSave }: {
  visible: boolean; initial: Routine | null; onClose: () => void; onSave: (name: string, ids: string[], id?: string) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [ids, setIds] = useState<string[]>(initial?.exerciseIds ?? []);
  const [picker, setPicker] = useState(false);
  const move = (i: number, d: -1 | 1) => setIds((a) => { const b = [...a]; const j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: 48 }}>
        <View style={s.head}>
          <Text style={s.title}>{initial ? 'Routine bearbeiten' : 'Neue Routine'}</Text>
          <Btn label="Abbrechen" kind="ghost" small onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <TextInput value={name} onChangeText={setName} placeholder="Name, z. B. Oberkörper A" placeholderTextColor={C.muted} style={s.input} maxLength={40} />
          {ids.length === 0 && <Text style={{ color: C.muted, fontWeight: '700', textAlign: 'center', marginVertical: 14 }}>Noch keine Übung. Füg welche hinzu.</Text>}
          {ids.map((id, i) => (
            <View key={id + i} style={s.item}>
              <View style={{ flex: 1 }}>
                <Text style={s.itemName}>{byId(id)?.name ?? id}</Text>
                <Text style={s.itemSub}>{byId(id)?.group} · {byId(id)?.kind}</Text>
              </View>
              <Pressable onPress={() => move(i, -1)} hitSlop={8} style={s.sq}><Text style={s.sqT}>↑</Text></Pressable>
              <Pressable onPress={() => move(i, 1)} hitSlop={8} style={s.sq}><Text style={s.sqT}>↓</Text></Pressable>
              <Pressable onPress={() => setIds((a) => a.filter((_, j) => j !== i))} hitSlop={8} style={s.sq}><Text style={[s.sqT, { color: C.danger }]}>✕</Text></Pressable>
            </View>
          ))}
          <Btn label="+ Übung hinzufügen" kind="ghost" onPress={() => setPicker(true)} />
          <Btn label="Speichern" onPress={() => onSave(name, ids, initial?.id)} style={{ marginTop: 10, opacity: ids.length ? 1 : 0.4 }} />
        </ScrollView>
        <ExercisePicker visible={picker} onClose={() => setPicker(false)} onPick={(e) => setIds((a) => (a.includes(e.id) ? a : [...a, e.id]))} />
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  title: { color: C.text, fontSize: 22, fontWeight: '900' },
  input: { backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: R.md, color: C.text, paddingVertical: 12, paddingHorizontal: 14, fontSize: 17, fontWeight: '800' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: R.md, padding: 12 },
  itemName: { color: C.text, fontSize: 15, fontWeight: '800' },
  itemSub: { color: C.muted, fontSize: 12, fontWeight: '600', marginTop: 1 },
  sq: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' },
  sqT: { color: C.text, fontWeight: '900', fontSize: 16 },
});
