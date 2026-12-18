# Hantel – Gym-App (Kraft & Calisthenics)

Expo (SDK 58) + expo-router + TypeScript. Daten liegen lokal (AsyncStorage), Supabase und Abos folgen später.

```bash
cd gym-app
npm install
npx expo start        # QR-Code mit Expo Go scannen, oder:  npm run web
npm run typecheck && npx expo lint
```

- `src/app/` Screens (Home, Training mit Routinen und Pausen-Timer, Übungen mit Details, Fortschritt, Einstellungen)
- `src/store/` Zustand + Speicherung, `src/lib/` Streak, XP, Rekorde, Stimmungslogik
- `src/data/exercises.ts` 46 Übungen + 4 Vorlagen
- `assets/mascot/` 25 Maskottchen-Posen

## Konto & Sync (Supabase)

- Projekt „hantel“ (eu-central-1). Schema und Zugriffsregeln: `../supabase/migrations/`.
- Anmeldung per E-Mail und Passwort (`src/store/auth.tsx`), Abgleich pro Element nach „letzter Schreibzugriff gewinnt“ (`src/lib/sync.ts`).
- Die App läuft auch ohne Konto; ein laufendes Training bleibt immer nur lokal.
- `src/config.ts` enthält nur öffentliche Werte (URL, publishable Key). Geschützt sind die Daten durch Row Level Security.
- Im Supabase-Dashboard unter Authentication > Providers > Email einstellen, ob die E-Mail bestätigt werden muss.

### Links aus E-Mails (Bestätigen, Passwort zurücksetzen)

- PKCE-Ablauf: Der Link öffnet `hantel://auth-confirm?code=…` bzw. `hantel://auth-reset?code=…`; die App löst den Code ein (`src/components/AuthCallback.tsx`).
- Im Supabase-Dashboard unter Authentication > URL Configuration müssen die Ziele erlaubt sein:
  `hantel://**` (fertige App), `exp://**` (Expo Go beim Entwickeln) und später die Web-Adresse. Sonst leitet Supabase auf die „Site URL“ um.

## Web-Version veröffentlichen (Expo Hosting)

```bash
cd gym-app
npm run build:web                 # baut dist/ und ergänzt Startbildschirm-Symbol und Vollbild-Tags
npx eas-cli deploy --prod         # lädt dist/ nach https://hantel.expo.app hoch
```

Hinweis: Die Web-Version hat keine Erinnerungen (die gibt es nur in der Handy-App). Die Redirect-URL `https://hantel.expo.app/**` muss in Supabase eingetragen sein, damit Mail-Links in der Web-Version zurückführen.
