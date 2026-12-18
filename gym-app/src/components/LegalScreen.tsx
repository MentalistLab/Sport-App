import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, R } from '../constants/theme';
import { LegalDoc, legalIsDraft } from '../data/legal';
import { Btn, Card, H1, Muted } from './ui';

export function LegalScreen({ doc }: { doc: LegalDoc }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
        <View style={s.head}>
          <H1>{doc.title}</H1>
          <Btn label="Zurück" kind="ghost" small onPress={() => router.navigate('/settings')} />
        </View>
        {legalIsDraft && (
          <Card style={{ borderColor: C.danger }}>
            <Text style={s.draft}>Entwurf: Die Angaben in [eckigen Klammern] sind noch nicht ausgefüllt.</Text>
          </Card>
        )}
        {doc.sections.map((sec) => (
          <Card key={sec.h}>
            <Text style={s.h}>{sec.h}</Text>
            {sec.p?.map((t, i) => <Text key={i} style={s.p}>{t}</Text>)}
            {sec.bullets?.map((t, i) => (
              <View key={i} style={s.bulletRow}>
                <Text style={s.bullet}>•</Text>
                <Text style={[s.p, { flex: 1, marginTop: 0 }]}>{t}</Text>
              </View>
            ))}
          </Card>
        ))}
        <Muted style={{ textAlign: 'center' }}>Hantel</Muted>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  draft: { color: C.danger, fontWeight: '800' },
  h: { color: C.accent, fontWeight: '900', fontSize: 15, marginBottom: 8 },
  p: { color: C.text, fontSize: 14, lineHeight: 21, fontWeight: '500', marginTop: 6, borderRadius: R.sm },
  bulletRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  bullet: { color: C.accent, fontWeight: '900', fontSize: 14, lineHeight: 21 },
});
