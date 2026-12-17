import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { C, R } from '../constants/theme';
import { EXERCISES, Exercise, GROUPS, Group, Kind } from '../data/exercises';
import { Btn, Chip } from './ui';

export function ExerciseList({ onPick, header }: { onPick: (e: Exercise) => void; header?: React.ReactNode }) {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<Kind | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const list = useMemo(() => EXERCISES.filter((e) =>
    (!kind || e.kind === kind) && (!group || e.group === group) && e.name.toLowerCase().includes(q.trim().toLowerCase())), [q, kind, group]);
  return (
    <FlatList
      data={list}
      keyExtractor={(e) => e.id}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 8 }}
      ListHeaderComponent={
        <View style={{ gap: 10, marginBottom: 6 }}>
          {header}
          <TextInput value={q} onChangeText={setQ} placeholder="Übung suchen…" placeholderTextColor={C.muted} style={s.search} />
          <View style={s.row}>
            <Chip label="Alle" on={!kind} onPress={() => setKind(null)} />
            <Chip label="Kraft" on={kind === 'Kraft'} onPress={() => setKind(kind === 'Kraft' ? null : 'Kraft')} />
            <Chip label="Calisthenics" on={kind === 'Calisthenics'} onPress={() => setKind(kind === 'Calisthenics' ? null : 'Calisthenics')} />
          </View>
          <View style={s.row}>
            {GROUPS.map((g) => <Chip key={g} label={g} on={group === g} onPress={() => setGroup(group === g ? null : g)} />)}
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={{ color: C.muted, textAlign: 'center', marginTop: 30, fontWeight: '700' }}>Keine Übung gefunden.</Text>}
      renderItem={({ item }) => (
        <Pressable onPress={() => onPick(item)} style={({ pressed }) => [s.item, pressed && { opacity: 0.7 }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.itemName}>{item.name}</Text>
            <Text style={s.itemSub}>{item.group} · {item.kind}{item.timed ? ' · Zeit' : ''}</Text>
          </View>
          <Text style={{ color: C.muted, fontSize: 20 }}>›</Text>
        </Pressable>
      )}
    />
  );
}

export function ExercisePicker({ visible, onClose, onPick }: { visible: boolean; onClose: () => void; onPick: (e: Exercise) => void }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: 48 }}>
        <View style={s.head}>
          <Text style={s.title}>Übung hinzufügen</Text>
          <Btn label="Schließen" kind="ghost" small onPress={onClose} />
        </View>
        <ExerciseList onPick={(e) => { onPick(e); onClose(); }} />
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  search: { backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: R.md, color: C.text, paddingVertical: 12, paddingHorizontal: 14, fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: R.md, padding: 14 },
  itemName: { color: C.text, fontSize: 16, fontWeight: '800' },
  itemSub: { color: C.muted, fontSize: 13, fontWeight: '600', marginTop: 2 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  title: { color: C.text, fontSize: 22, fontWeight: '900' },
});
