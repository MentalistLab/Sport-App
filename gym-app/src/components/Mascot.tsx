import { Image } from 'expo-image';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Mood, MOODS, pickLine } from '../lib/mascot';

export function Mascot({ mood, size = 260, line, bubble = true }: { mood: Mood; size?: number; line?: string; bubble?: boolean }) {
  const [seed, setSeed] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const text = useMemo(() => line ?? pickLine(mood), [mood, line, seed]);
  return (
    <View style={s.wrap}>
      {bubble && (
        <View style={s.bubble}>
          <Text style={s.bubbleText}>{text}</Text>
          <View style={s.tail} />
        </View>
      )}
      <Pressable onPress={() => setSeed((x) => x + 1)} accessibilityLabel="Maskottchen Hantel">
        <Image source={MOODS[mood]} style={{ width: size, height: size }} contentFit="contain" transition={180} />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', backgroundColor: '#000' },
  bubble: { backgroundColor: '#fff', borderRadius: 18, paddingVertical: 12, paddingHorizontal: 16, marginHorizontal: 12, marginBottom: 12, maxWidth: 340 },
  bubbleText: { color: '#14141a', fontWeight: '800', fontSize: 15, lineHeight: 20, textAlign: 'center' },
  tail: { position: 'absolute', alignSelf: 'center', bottom: -7, width: 16, height: 16, backgroundColor: '#fff', transform: [{ rotate: '45deg' }], borderRadius: 3 },
});
