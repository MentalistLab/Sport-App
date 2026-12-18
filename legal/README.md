# Rechtliches für „Hantel“ – Entwürfe

Inhalt:

- `datenschutz.md` – Datenschutzerklärung (Entwurf)
- `impressum.md` – Impressum (Entwurf)

Beide Dateien wurden auf Basis dessen geschrieben, was die App wirklich tut (Stand des Codes). **Keine Rechtsberatung.** Vor der Veröffentlichung prüfen lassen.

## Was noch zu tun ist

1. Alle `[Platzhalter]` ausfüllen.
2. Beide Texte als **öffentliche Webseite** bereitstellen. Apple und Google verlangen eine Adresse (URL) für die Datenschutzerklärung. Das Impressum sollte auch dort und in der App erreichbar sein.
3. Offene Fragen für die Prüfung:
   - Einwilligung für Trainingsdaten (Art. 9 DSGVO) bei der Kontoerstellung nötig?
   - Auftragsverarbeitungsvertrag (DPA) mit Supabase abschließen.
   - Mindestalter (16?) festlegen und im Store als Altersfreigabe angeben.
   - Wenn du später einen eigenen E-Mail-Dienst, Bezahl-Dienst (RevenueCat), Crash-Berichte oder Analyse einbaust, muss die Datenschutzerklärung ergänzt werden.
4. Verlinken: In der App im Bereich Einstellungen ein Eintrag „Datenschutz“ und „Impressum“ (noch nicht gebaut).

## Antworten für die Store-Datenschutzangaben (Entwurf)

Apple „App Privacy“ und Google „Data safety“, Stand des Codes:

| Datenart | Erhoben? | Mit dir verknüpft? | Zweck |
|---|---|---|---|
| E-Mail-Adresse | Ja, nur mit Konto | Ja | App-Funktionen (Anmeldung) |
| Fitness-/Trainingsdaten | Ja, nur mit Konto | Ja | App-Funktionen (Speichern, Abgleich) |
| Anzeigename, Einstellungen, Routinen | Ja, nur mit Konto | Ja | App-Funktionen |
| Standort, Kontakte, Fotos, Mikrofon | Nein | – | – |
| Werbe-Kennung, Analyse, Absturzberichte | Nein | – | – |
| Tracking über andere Apps | Nein | – | – |

Außerdem: Daten werden bei der Übertragung verschlüsselt. Löschen des Kontos ist in der App möglich (das verlangen beide Stores).

## In der App

Die Texte stehen auch in der App unter **Einstellungen → Rechtliches** (`gym-app/src/data/legal.ts`). Deine Angaben trägst du dort **einmal** in `LEGAL_CONFIG` ein. Solange noch ein Wert in `[eckigen Klammern]` steht, zeigt die App oben den Hinweis „Entwurf“. Wenn du die Texte hier in `legal/*.md` änderst, ändere sie bitte auch in `legal.ts`.
