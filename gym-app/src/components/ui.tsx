import React from 'react';
import { Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { C, R } from '../constants/theme';

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Btn({ label, onPress, kind = 'primary', style, small }: {
  label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger'; style?: ViewStyle; small?: boolean;
}) {
  const bg = kind === 'primary' ? C.accent : kind === 'danger' ? 'transparent' : C.card2;
  const fg = kind === 'primary' ? C.accentText : kind === 'danger' ? C.danger : C.text;
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: bg, opacity: pressed ? 0.8 : 1 }, kind === 'danger' && { borderWidth: 2, borderColor: C.danger }, style]}>
      <Text style={[s.btnText, { color: fg }, small && { fontSize: 14 }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, on, onPress, compact }: { label: string; on: boolean; onPress: () => void; compact?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, compact && { paddingHorizontal: 9 }, on && { backgroundColor: C.accent, borderColor: C.accent }]}>
      <Text style={[s.chipText, on && { color: C.accentText }]}>{label}</Text>
    </Pressable>
  );
}

export const H1 = ({ children, style }: { children: React.ReactNode; style?: TextStyle }) => <Text style={[s.h1, style]}>{children}</Text>;
export const Muted = ({ children, style }: { children: React.ReactNode; style?: TextStyle }) => <Text style={[s.muted, style]}>{children}</Text>;
export const Label = ({ children }: { children: React.ReactNode }) => <Text style={s.label}>{children}</Text>;

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.lg, borderWidth: 2, borderColor: C.line, padding: 16 },
  btn: { borderRadius: R.md, paddingVertical: 16, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { paddingVertical: 10, paddingHorizontal: 14 },
  btnText: { fontSize: 17, fontWeight: '900' },
  chip: { borderRadius: 14, borderWidth: 2, borderColor: C.line, backgroundColor: C.card, paddingVertical: 8, paddingHorizontal: 14 },
  chipText: { color: C.muted, fontWeight: '800', fontSize: 13 },
  h1: { color: C.text, fontSize: 26, fontWeight: '900' },
  muted: { color: C.muted, fontSize: 14, fontWeight: '600' },
  label: { color: C.muted, fontSize: 12, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 },
});
