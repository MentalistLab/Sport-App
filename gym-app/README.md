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
