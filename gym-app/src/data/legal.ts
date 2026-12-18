// Rechtstexte der App. Entwurf, nicht rechtlich geprüft.
// Alles, was du ausfüllen musst, steht in LEGAL_CONFIG. Solange dort noch ein Wert in [eckigen Klammern]
// steht, zeigt die App oben einen Hinweis „Entwurf“. Die Langfassung liegt in /legal/*.md (dort bitte mitpflegen).

export const LEGAL_CONFIG = {
  name: '[Vor- und Nachname bzw. Firma]',
  street: '[Straße und Hausnummer]',
  city: '[PLZ Ort]',
  country: '[Land]',
  email: '[E-Mail-Adresse]',
  phone: '[Telefonnummer oder Kontaktformular]',
  vatLine: '[Umsatzsteuer-ID nach § 27a UStG oder Hinweis nach § 19 UStG]',
  authority: '[zuständige Datenschutz-Aufsichtsbehörde]',
  minAge: '[16]',
  updated: '[Datum]',
};

export const legalIsDraft = Object.values(LEGAL_CONFIG).some((v) => v.startsWith('['));

export type LegalSection = { h: string; p?: string[]; bullets?: string[] };
export type LegalDoc = { title: string; sections: LegalSection[] };

const c = LEGAL_CONFIG;

export const PRIVACY: LegalDoc = {
  title: 'Datenschutz',
  sections: [
    {
      h: 'Stand',
      p: [`${c.updated}`],
    },
    {
      h: '1. Verantwortlicher',
      p: [`${c.name}\n${c.street}\n${c.city}, ${c.country}\nE-Mail: ${c.email}`],
    },
    {
      h: '2. Worum es geht',
      p: ['„Hantel“ ist eine Trainings-App für Kraftsport und Calisthenics. Du trägst deine Trainings selbst ein. Hier steht, welche Daten dabei verarbeitet werden, wofür, und welche Rechte du hast.'],
    },
    {
      h: '3. Nutzung ohne Konto',
      p: [
        'Ohne Konto bleiben alle Daten nur auf deinem Gerät: Trainings, Routinen und Einstellungen (Anzeigename, Einheit kg/lb, Pausenzeit, Erinnerungen). Wir bekommen sie nicht und übertragen nichts an Server.',
        'Wenn du die App löschst oder in den Einstellungen „Alle Daten löschen“ wählst, sind diese Daten weg.',
      ],
    },
    {
      h: '4. Nutzung mit Konto',
      p: ['Wenn du ein Konto anlegst, damit deine Daten auf mehreren Geräten verfügbar sind und gesichert werden, verarbeiten wir:'],
      bullets: [
        'E-Mail-Adresse: für Anmeldung sowie Bestätigungs- und Passwort-Mails',
        'Passwort: nur in verschlüsselter Form (Hash), nicht im Klartext',
        'Trainings (Übungen, Sätze, Gewicht, Wiederholungen, Zeiten, Datum): zum Speichern und Abgleichen zwischen deinen Geräten',
        'Routinen (deine gespeicherten Trainingspläne)',
        'Einstellungen (Anzeigename, Einheit, Pausenzeit, Erinnerungen)',
        'Zeitstempel der letzten Änderung, damit die neueste Änderung gewinnt',
      ],
    },
    {
      h: 'Rechtsgrundlage',
      p: [
        'Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO): Ohne diese Daten können wir das Konto und den Abgleich nicht anbieten.',
        'Trainingsdaten können Rückschlüsse auf deine Gesundheit oder Fitness zulassen. Wir nutzen sie nur für die App-Funktionen und geben sie nicht weiter.',
      ],
    },
    {
      h: '5. Wo die Daten gespeichert werden',
      p: [
        'Für das Konto nutzen wir den Dienst Supabase (Supabase, Inc., USA). Die Datenbank steht in einem Rechenzentrum in Frankfurt am Main (EU).',
        'Supabase handelt als unser Auftragsverarbeiter. Weil Supabase ein US-Unternehmen ist, kann ein Zugriff aus den USA nicht völlig ausgeschlossen werden. Grundlage für die Übermittlung sind die EU-Standardvertragsklauseln.',
        'Technisch bedingt können beim Zugriff Verbindungsdaten wie die IP-Adresse in Server-Protokollen von Supabase landen. Das dient dem sicheren Betrieb (Art. 6 Abs. 1 lit. f DSGVO).',
      ],
    },
    {
      h: '6. E-Mails',
      p: ['Bestätigungs- und Passwort-Mails werden über Supabase oder einen von uns genutzten E-Mail-Dienst verschickt. Dabei wird deine E-Mail-Adresse an diesen Dienst übergeben. Wir schicken keine Werbung.'],
    },
    {
      h: '7. Erinnerungen',
      p: [
        'Wenn du Trainings-Erinnerungen einschaltest, fragt die App nach der Erlaubnis für Mitteilungen. Die Erinnerungen werden lokal auf deinem Gerät geplant. Dafür werden keine Daten an einen Server geschickt.',
        'Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie jederzeit in den App-Einstellungen oder den Systemeinstellungen widerrufen.',
      ],
    },
    {
      h: '8. Was wir nicht tun',
      bullets: [
        'Keine Werbung und keine Werbe-Kennungen',
        'Kein Tracking und keine Analyse-Dienste in der App',
        'Kein Verkauf und keine Weitergabe deiner Daten an Dritte, außer an die oben genannten Dienstleister',
      ],
    },
    {
      h: '9. App Stores',
      p: ['Wenn du die App aus dem Apple App Store oder von Google Play lädst, verarbeiten Apple bzw. Google Daten dazu in eigener Verantwortung. Darauf haben wir keinen Einfluss. Es gelten deren Datenschutzerklärungen.'],
    },
    {
      h: '10. Speicherdauer und Löschung',
      bullets: [
        'Konto- und Trainingsdaten speichern wir, solange dein Konto besteht.',
        'Du kannst dein Konto in der App selbst löschen (Einstellungen → Konto). Dabei werden E-Mail, Trainings, Routinen und Einstellungen auf dem Server gelöscht.',
      ],
    },
    {
      h: '11. Deine Rechte',
      p: ['Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Einmal erteilte Einwilligungen kannst du für die Zukunft widerrufen. Deine Daten kannst du in den Einstellungen als Datei exportieren.', `Schreib uns dazu an ${c.email}. Du kannst dich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren: ${c.authority}.`],
    },
    {
      h: '12. Alter',
      p: [`Die App richtet sich an Personen ab ${c.minAge} Jahren.`],
    },
    {
      h: '13. Sicherheit',
      p: ['Die Verbindung zwischen App und Server ist verschlüsselt (HTTPS). Zugriffsregeln in der Datenbank sorgen dafür, dass jedes Konto nur seine eigenen Daten sehen und ändern kann.'],
    },
    {
      h: '14. Änderungen',
      p: ['Wenn wir die App oder diese Erklärung ändern, passen wir sie an und nennen oben das neue Datum.'],
    },
  ],
};

export const IMPRINT: LegalDoc = {
  title: 'Impressum',
  sections: [
    {
      h: 'Angaben nach § 5 DDG',
      p: [`${c.name}\n${c.street}\n${c.city}\n${c.country}`],
    },
    {
      h: 'Kontakt',
      p: [`E-Mail: ${c.email}\n${c.phone}`],
    },
    {
      h: 'Umsatzsteuer',
      p: [c.vatLine],
    },
    {
      h: 'Streitbeilegung',
      p: ['Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'],
    },
    {
      h: 'Hinweis zum Training',
      p: ['Die Inhalte der App (Übungen, Beschreibungen, Tipps) dienen der allgemeinen Information und ersetzen keine ärztliche Beratung und kein persönliches Training. Bei Beschwerden oder Vorerkrankungen sprich vorher mit einer Ärztin oder einem Arzt. Du trainierst auf eigene Verantwortung.'],
    },
  ],
};
