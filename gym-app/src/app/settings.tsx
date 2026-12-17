import { router } from 'expo-router';
import React from 'react';
import { Alert, Platform, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Card, Chip, H1, Label, Muted } from '../components/ui';
import { C, R } from '../constants/theme';
import { useStore } from '../store/store';

export default function Settings() {
  const { state, setSettings, resetData } = useStore();
  const { settings, history, routines } = state;

  const exportData = async () => {
    const json = JSON.stringify({ app: 'hantel', exportedAt: new Date().toISOString(), history, routines, settings }, null, 2);
    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = `hantel-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      URL.revokeObjectURL(url);
    } else {
      await Share.share({ message: json, title: 'Hantel Backup' }).catch(() => {});
    }
  };

  const reset = () => {
    const msg = `${history.length} Workouts und ${routines.length} Routinen werden gelöscht. Das lässt sich nicht rückgängig machen.`;
    if (Platform.OS === 'web') { if (window.confirm(`Alle Daten löschen?\n${msg}`)) resetData(); return; }
    Alert.alert('Alle Daten löschen?', msg, [{ text: 'Abbrechen', style: 'cancel' }, { text: 'Löschen', style: 'destructive', onPress: resetData }]);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <H1>Einstellungen</H1>
          <Btn label="Zurück" kind="ghost" small onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} />
        </View>

        <Card>
          <Label>Dein Name</Label>
          <TextInput value={settings.name} onChangeText={(name) => setSettings({ name })} placeholder="Wie soll Hantel dich nennen?" placeholderTextColor={C.muted} maxLength={24} style={s.input} />
        </Card>

        <Card>
          <Label>Gewichtseinheit</Label>
          <View style={s.row}>
            <Chip label="Kilogramm (kg)" on={settings.unit === 'kg'} onPress={() => setSettings({ unit: 'kg' })} />
            <Chip label="Pfund (lb)" on={settings.unit === 'lb'} onPress={() => setSettings({ unit: 'lb' })} />
          </View>
          <Muted style={{ marginTop: 8 }}>Intern wird alles in kg gespeichert, du kannst jederzeit wechseln.</Muted>
        </Card>

        <Card>
          <Label>Standard-Pause nach einem Satz</Label>
          <View style={s.row}>
            {[60, 90, 120, 180].map((n) => <Chip key={n} label={`${n} s`} on={settings.restSec === n} onPress={() => setSettings({ restSec: n })} />)}
          </View>
        </Card>

        <Card>
          <Label>Deine Daten</Label>
          <Text style={{ color: C.text, fontWeight: '800' }}>{history.length} Workouts · {routines.length} Routinen</Text>
          <Muted style={{ marginTop: 4, marginBottom: 12 }}>Die Daten liegen nur auf diesem Gerät. Exportier sie regelmäßig als Backup.</Muted>
          <Btn label="Backup exportieren" kind="ghost" onPress={exportData} />
          <Btn label="Alle Daten löschen" kind="danger" small onPress={reset} style={{ marginTop: 10 }} />
        </Card>

        <Muted style={{ textAlign: 'center', marginTop: 8 }}>Hantel · Version 0.1</Muted>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  input: { backgroundColor: C.card2, borderRadius: R.sm, color: C.text, fontSize: 17, fontWeight: '800', paddingVertical: 11, paddingHorizontal: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
