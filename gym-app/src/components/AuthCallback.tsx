import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, R } from '../constants/theme';
import { Mood, MOODS } from '../lib/mascot';
import { useAuth } from '../store/auth';
import { Btn, Card, H1, Muted } from './ui';

type Phase = 'working' | 'done' | 'failed';

/** Gemeinsame Seite für Links aus E-Mails: Code einlösen, danach Bestätigung bzw. neues Passwort. */
export function AuthCallback({ kind }: { kind: 'confirm' | 'reset' }) {
  const { code, error_description } = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const { exchangeCode, updatePassword, session } = useAuth();
  const [phase, setPhase] = useState<Phase>('working');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const started = useRef<string | null>(null);

  // Ein Code gilt nur einmal: pro Code genau ein Einlösen.
  useEffect(() => {
    if (!code) return;
    if (started.current === code) return;
    started.current = code;
    let alive = true;
    exchangeCode(code).then((r) => { if (alive) setPhase(r.ok ? 'done' : 'failed'); });
    return () => { alive = false; };
  }, [code, exchangeCode]);

  // Ohne Code: angemeldet = nichts zu tun, sonst ist der Link kaputt.
  const eff: Phase = !code ? (session ? 'done' : 'failed') : phase;
  const failed = eff === 'failed' || !!error_description;
  const mood: Mood = failed ? 'sad' : kind === 'confirm' && eff === 'done' ? 'celebrate' : eff === 'done' ? 'thumbsup' : 'watch';

  const save = async () => {
    setErr(null);
    if (pw.length < 8) return setErr('Das Passwort braucht mindestens 8 Zeichen.');
    if (pw !== pw2) return setErr('Die beiden Passwörter sind nicht gleich.');
    setBusy(true);
    const r = await updatePassword(pw);
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    setSaved(true);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <H1>{kind === 'confirm' ? 'E-Mail bestätigen' : 'Neues Passwort'}</H1>
        <View style={{ alignItems: 'center' }}>
          <Image source={MOODS[mood]} style={{ width: 190, height: 190 }} contentFit="contain" />
        </View>

        {failed ? (
          <Card style={{ gap: 10 }}>
            <Text style={s.title}>{kind === 'confirm' ? 'Das hat sich nicht öffnen lassen' : 'Der Link funktioniert nicht mehr'}</Text>
            <Muted>
              {kind === 'confirm'
                ? 'Falls du den Link auf einem anderen Gerät geöffnet hast, ist deine Adresse trotzdem bestätigt. Melde dich einfach an.'
                : 'Er ist abgelaufen, schon benutzt oder auf einem anderen Gerät geöffnet worden. Fordere einen neuen an und öffne ihn auf diesem Handy.'}
            </Muted>
            <Btn label={kind === 'confirm' ? 'Zur Anmeldung' : 'Neuen Link anfordern'} onPress={() => router.replace('/account')} />
          </Card>
        ) : eff === 'working' ? (
          <Muted style={{ textAlign: 'center' }}>Einen Moment…</Muted>
        ) : kind === 'confirm' ? (
          <Card style={{ gap: 10 }}>
            <Text style={s.title}>Geschafft! Deine E-Mail ist bestätigt.</Text>
            <Muted>Du bist angemeldet, deine Daten werden gesichert.</Muted>
            <Btn label="Los geht’s" onPress={() => router.replace('/')} />
          </Card>
        ) : saved ? (
          <Card style={{ gap: 10 }}>
            <Text style={s.title}>Passwort geändert.</Text>
            <Muted>Du bist angemeldet.</Muted>
            <Btn label="Weiter" onPress={() => router.replace('/')} />
          </Card>
        ) : (
          <Card style={{ gap: 10 }}>
            <Text style={s.title}>Wähl ein neues Passwort</Text>
            <TextInput value={pw} onChangeText={setPw} placeholder="Neues Passwort (mind. 8 Zeichen)" placeholderTextColor={C.muted} style={s.input} secureTextEntry autoCapitalize="none" textContentType="newPassword" />
            <TextInput value={pw2} onChangeText={setPw2} placeholder="Noch einmal" placeholderTextColor={C.muted} style={s.input} secureTextEntry autoCapitalize="none" textContentType="newPassword" onSubmitEditing={save} />
            {err && <Text style={s.err}>{err}</Text>}
            <Btn label={busy ? 'Einen Moment…' : 'Passwort speichern'} onPress={busy ? () => {} : save} />
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  title: { color: C.text, fontSize: 18, fontWeight: '900' },
  input: { backgroundColor: C.card2, borderRadius: R.sm, color: C.text, fontSize: 16, fontWeight: '700', paddingVertical: 13, paddingHorizontal: 14 },
  err: { color: C.danger, fontWeight: '800' },
});
