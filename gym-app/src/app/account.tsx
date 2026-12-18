import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Btn, Card, H1, Muted } from '../components/ui';
import { C, R } from '../constants/theme';
import { MOODS } from '../lib/mascot';
import { useAuth } from '../store/auth';

export default function Account() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const back = () => (router.canGoBack() ? router.back() : router.navigate('/settings'));

  const submit = async () => {
    setError(null); setInfo(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Bitte gib eine gültige E-Mail-Adresse ein.');
    if (mode === 'up' && pw.length < 8) return setError('Das Passwort braucht mindestens 8 Zeichen.');
    if (!pw) return setError('Bitte gib dein Passwort ein.');
    setBusy(true);
    const r = mode === 'in' ? await signIn(email, pw) : await signUp(email, pw);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    if (r.needsConfirm) { setInfo('Fast geschafft: Wir haben dir eine E-Mail geschickt. Tipp auf den Link darin, danach kannst du dich anmelden.'); setMode('in'); setPw(''); return; }
    back();
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <H1>{mode === 'in' ? 'Anmelden' : 'Konto erstellen'}</H1>
            <Btn label="Zurück" kind="ghost" small onPress={back} />
          </View>
          <View style={{ alignItems: 'center' }}>
            <Image source={MOODS.wave} style={{ width: 170, height: 170 }} contentFit="contain" />
          </View>
          <Muted style={{ textAlign: 'center' }}>Mit Konto sind deine Workouts gesichert und auf all deinen Geräten da. Ohne Konto funktioniert die App weiter.</Muted>

          <Card style={{ gap: 10 }}>
            <TextInput value={email} onChangeText={setEmail} placeholder="E-Mail" placeholderTextColor={C.muted} style={s.input}
              autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" autoComplete="email" />
            <TextInput value={pw} onChangeText={setPw} placeholder={mode === 'up' ? 'Passwort (mind. 8 Zeichen)' : 'Passwort'} placeholderTextColor={C.muted} style={s.input}
              secureTextEntry autoCapitalize="none" textContentType={mode === 'up' ? 'newPassword' : 'password'} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} onSubmitEditing={submit} />
            {error && <Text style={s.error}>{error}</Text>}
            {info && <Text style={s.info}>{info}</Text>}
            <Btn label={busy ? 'Einen Moment…' : mode === 'in' ? 'Anmelden' : 'Konto erstellen'} onPress={busy ? () => {} : submit} />
          </Card>

          <Btn label={mode === 'in' ? 'Neu hier? Konto erstellen' : 'Schon ein Konto? Anmelden'} kind="ghost" small onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setError(null); setInfo(null); }} />
          <Muted style={{ textAlign: 'center', fontSize: 12 }}>Gespeichert werden E-Mail, Workouts, Routinen und deine Einstellungen. Du kannst das Konto jederzeit in den Einstellungen löschen.</Muted>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  input: { backgroundColor: C.card2, borderRadius: R.sm, color: C.text, fontSize: 16, fontWeight: '700', paddingVertical: 13, paddingHorizontal: 14 },
  error: { color: C.danger, fontWeight: '800' },
  info: { color: C.accent, fontWeight: '800' },
});
