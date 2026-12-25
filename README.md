# Tapa a Tapa – Spanisch lernen, Häppchen für Häppchen

Eine Lern-App für Deutschsprachige, komplett auf Deutsch erklärt und **offline** nutzbar. Gelernt wird Spanisch, wie man es in Spanien spricht. Der Kurs führt in 48 Einheiten und vier Stufen (A1, A1+, A2, B1) bis B1, mit rund 1250 Wörtern, 1450 Sätzen und 140 Grammatikthemen. Die App gibt es vorerst nur für Android.

* **Lernpfad** aus Lektionen, Grammatik, Dialog, Rollen-Mission, Blitzrunde und Test, am Ende jeder Stufe eine Abschlussprüfung
* **20 Lesegeschichten** und **16 Missionen**, in denen du selbst antwortest
* **Carlos und Pedro**: Anfangs kennen sich der Stier und das andalusische Pferd nicht, mit jeder gelernten Station rücken sie näher zusammen (`src/lib/romance.ts`). In neun **Date-Missionen** flüsterst du Carlos zu, was er sagen soll, die letzte ist die Hochzeit
* **El gran golpe**: Die Iberische Luchsin Triana plant einen Raubüberfall. Zwölf Missionen, neue Wörter übst du vorher in einer kleinen Vorbereitung. Beide Geschichten stehen im Tab **Geschichten** unter „Lernen“, werden mit dem Kursfortschritt frei und sind freiwillig (`src/lib/storylines.ts`)
* **el oder la** und **Verbformen** als eigene Übungen: Gegenwart, Perfekt, Indefinido, Imperfekt, Futur, Konditional und beide Subjuntivos, jeweils ab der Einheit, die sie erklärt
* **Minispiele** als eigener Tab unter „Lernen“: Tapas-Regen, Piñata, Sopa de letras, Memory, ¿Verdad o mentira?, Hör-Bingo, acht Endgegner und Rennen gegen die Uhr
* **Sammelheft** mit 250 selbst gezeichneten Pets aus Spanien, je 50 Tiere, Speisen und Getränke, Orte, Kulturobjekte und Pets zu Gesang und Tanz, jedes mit einer Beschreibung auf Deutsch und Spanisch: Jede geschaffte Lektion, jedes Date und jedes gewonnene Minispiel bringt eins, mit einem von fünf Seltenheits-Stempeln (`src/lib/pets.ts`)
* Beide Maskottchen sind selbst gezeichnet (`src/components/Carlos.tsx`, `Pedro.tsx`), ebenso Triana (`Triana.tsx`)
* **Wiederholungen** genau dann, wenn du sie brauchst (FSRS über [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs))
* **Vorlesen** mit der spanischen Stimme deines Geräts, dazu Hör-, Sprech- und Schreibübungen
* **Freund-Duell**: zehn Wörter als Code verschicken, ohne Server und Anmeldung

## Installation (Android)

1. Auf dem Handy **Releases** öffnen und die neueste `TapaATapa-1.x.apk` herunterladen.
2. Datei öffnen und die Installation erlauben, wenn Android danach fragt.
3. Spricht die App kein Spanisch: Einstellungen → Text-in-Sprache → Google → Sprachdaten installieren → Spanisch (Spanien).

Die App meldet neue Versionen selbst. Geladen wird erst auf Knopfdruck, und nur, wenn Signatur und Prüfsumme der Update-Liste stimmen. Der Lernstand bleibt erhalten.

## Entwicklung

```bash
npm install
npm run dev       # im Browser ausprobieren
npm test          # Tests
npm run build     # Daten erzeugen, Typprüfung, Build nach dist/
npx cap sync android && (cd android && ./gradlew assembleDebug)   # Android-APK (Android SDK nötig)
```

* Kursinhalte: `content/a1.txt`, `a1plus.txt`, `a2.txt`, `b1.txt`, `missions.txt`, `atraco.txt` und `stories.txt`, das Format steht oben in `a1.txt` und den drei letzten Dateien. `scripts/build-data.mjs` baut daraus die Daten und meldet unbekannte Wörter, `node scripts/build-data.mjs --pruefen` listet zusätzlich Wörter, die vor ihrer Einheit vorkommen, und mehrdeutige Formen.
* Verbformen berechnet `scripts/conjugate.mjs`.
* Mehr als 1296 Wörter passen nicht in die Duell-Codes (`src/lib/duel.ts`).
* Kursbezogene Einstellungen und Texte: `src/course/es.ts`, Farben: `src/course/theme-es.css`

Die App ist aus [Hànzì Weg](https://github.com/butztill/MandarinApp) entstanden. Einige Teile der gemeinsamen Basis für Schriftzeichen und Töne stecken noch im Code, sind hier aber abgeschaltet (`hanzi: false`).

### Neue Version veröffentlichen

Actions → „Neue Version veröffentlichen“ → „Run workflow“ auf `main`. Ein Push allein veröffentlicht nichts.

### Signierschlüssel

Der Schlüssel liegt nie im Repository, sondern in den Repo-Secrets (Settings → Secrets and variables → Actions). Einmalig anlegen:

```bash
keytool -genkeypair -v -keystore tapaatapa.keystore -alias tapaatapa -keyalg RSA -keysize 4096 -validity 10000
base64 -w0 tapaatapa.keystore   # macOS: base64 -i tapaatapa.keystore
```

| Secret | Inhalt |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Ausgabe von `base64` |
| `ANDROID_KEYSTORE_PASSWORD` | Passwort des Keystores |
| `ANDROID_KEY_PASSWORD` | nur nötig, wenn der Schlüssel ein eigenes Passwort hat |
| `ANDROID_KEY_ALIAS` | nur nötig, wenn er nicht `tapaatapa` heißt |

Die Keystore-Datei gut sichern: Ohne sie lassen sich Updates nicht mehr über die alte App installieren.

## Lizenz

Code und Kursinhalte: [MIT](LICENSE). Wörter, Sätze und Erklärungen sind für diese App geschrieben, fremde Wortlisten oder Stimmen sind nicht enthalten.
