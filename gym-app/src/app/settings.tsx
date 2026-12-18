import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Card, Chip, H1, Label, Muted } from '../components/ui';
import { C, R } from '../constants/theme';
import { ensurePermission, remindersSupported, sendTestNotification } from '../lib/reminders';
import { useStore } from '../store/store';

export default function Settings() {
  const { state, setSettings, resetData } = useStore();
  const { settings, history, routines } = state;
  const rem = settings.reminders;
  const [denied, setDenied] = useState(false);
  const setRem = (patch: Partial<typeof rem>) => setSettings({ reminders: { ...rem, ...patch } });
  const toggleRem = async (on: boolean) => {
    if (!on) return setRem({ enabled: false });
    const ok = await ensurePermission();
    setDenied(!ok);
    if (ok) setRem({ enabled: true });
  };
  const step = (field: 'hour' | 'minute', d: 1 | -1) =>
    setRem(field === 'hour' ? { hour: (rem.hour + d + 24) % 24 } : { minute: (rem.minute + d * 15 + 60) % 60 });
  const two = (n: number) => String(n).padStart(2, '0');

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
          <View style={s.remHead}>
            <Label>Trainings-Erinnerung</Label>
            <Switch value={rem.enabled && remindersSupported} onValueChange={toggleRem} disabled={!remindersSupported}
              trackColor={{ false: C.line, true: C.accent }} thumbColor="#fff" />
          </View>
          {!remindersSupported && <Muted>Erinnerungen gibt es nur in der App auf dem Handy, nicht im Browser.</Muted>}
          {denied && <Text style={{ color: C.danger, fontWeight: '700', marginBottom: 8 }}>Benachrichtigungen sind blockiert. Erlaub sie in den Handy-Einstellungen unter „Hantel“.</Text>}
          {remindersSupported && rem.enabled && (
            <View style={{ gap: 14 }}>
              <View style={[s.row, { gap: 6 }]}>
                {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => (
                  <Chip key={d} compact label={d} on={rem.days[i]} onPress={() => setRem({ days: rem.days.map((x, j) => (j === i ? !x : x)) })} />
                ))}
              </View>
              <View style={s.timeRow}>
                <Text style={s.timeLabel}>Uhrzeit</Text>
                <Pressable onPress={() => step('hour', -1)} style={s.sq} accessibilityLabel="Stunde früher"><Text style={s.sqT}>−</Text></Pressable>
                <Text style={s.time}>{two(rem.hour)}</Text>
                <Pressable onPress={() => step('hour', 1)} style={s.sq} accessibilityLabel="Stunde später"><Text style={s.sqT}>+</Text></Pressable>
                <Text style={s.time}>:</Text>
                <Pressable onPress={() => step('minute', -1)} style={s.sq} accessibilityLabel="Minuten früher"><Text style={s.sqT}>−</Text></Pressable>
                <Text style={s.time}>{two(rem.minute)}</Text>
                <Pressable onPress={() => step('minute', 1)} style={s.sq} accessibilityLabel="Minuten später"><Text style={s.sqT}>+</Text></Pressable>
              </View>
              <Muted>An Tagen, an denen du schon trainiert hast, schweigt Hantel. Nach ein paar Tagen Pause wird sie frecher.</Muted>
              <Btn label="Test-Benachrichtigung (in 5 Sekunden)" kind="ghost" small onPress={() => sendTestNotification().catch(() => {})} />
            </View>
          )}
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
  remHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timeLabel: { color: C.text, fontWeight: '800', flex: 1 },
  time: { color: C.accent, fontSize: 22, fontWeight: '900', minWidth: 28, textAlign: 'center' },
  sq: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' },
  sqT: { color: C.text, fontWeight: '900', fontSize: 18 },
});
