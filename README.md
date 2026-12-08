# Kurslauf (Android)

Das Trading-Spiel „Kurslauf“ als Android-App. Die App ist ein WebView um das Spiel
(`app/src/main/assets/index.html` + Lightweight Charts `lwc.js`), läuft komplett offline
und speichert den Spielstand auf dem Handy.

## APK bekommen
Jeder Push auf `main` baut automatisch eine neue APK (GitHub Actions → „APK bauen“).
Die fertige Datei liegt unter **Releases** (rechts auf der Repo-Seite).

## Installieren
1. `Kurslauf-1.0.X.apk` aus dem neuesten Release runterladen.
2. Datei öffnen. Android fragt einmal, ob der Browser/Dateimanager „Apps aus unbekannten Quellen“
   installieren darf → erlauben → zurück → Installieren.
3. Bei „Play Protect“-Hinweis: „Trotzdem installieren“.

Updates genauso installieren, der Spielstand bleibt erhalten (alle Versionen sind mit demselben
Schlüssel `app/kurslauf.keystore` signiert).

## Spiel ändern
Nur `app/src/main/assets/index.html` bearbeiten und pushen.
