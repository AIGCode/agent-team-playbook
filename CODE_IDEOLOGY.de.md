[English](CODE_IDEOLOGY.md) · [Українська](CODE_IDEOLOGY.uk.md) · Deutsch

# Wie Code hier gebaut wird und warum

Solange die Projekte klein waren, lief der Code monatelang stabil, und die Frage „wie man ihn baut“ stellte sich nicht. Bei einem großen Projekt stieß ich auf Spaghetti-Code, für mich nenne ich ihn Bart. An einer Stelle sind verschiedene Aufgaben und Verbindungen vermischt, und eine Änderung an der einen macht die andere kaputt. Wenn in eine bereits funktionierende Funktion ein neuer Block eingebaut werden muss, gibt es keine Stelle, an der man ihn anschließen kann: Es gibt keine Verbindungsstellen, es gibt verstreuten Code, in dem ein und dasselbe an mehreren Stellen geschrieben ist.

Mit Werkzeugen lässt sich das nicht heilen. Ich musste die Art selbst ändern, wie Code gebaut wird.

## Die Idee

Die Anwendung wird in Schichten zerlegt. Jede Schicht hat eine Verantwortung und ein Verbot für fremde. Sie zu vermischen ist nirgends möglich, weil jedem Stück Code im Voraus ein Platz zugewiesen ist.

Einen Bart sucht man nicht hinterher. Man lässt ihn in dem Moment nicht herein, in dem Code geschrieben oder geändert wird.

## Die Kette: was wovon abhängt

```text
Architektur: woraus die Anwendung zusammengesetzt ist (Module, ihre Türen, Ereignisse)
   darin gibt es keine Logik, deshalb kann sich dort kein Bart einnisten
↓
Funktionale Spezifikation: was die Anwendung in jedem Fall tut
   Tabellen „Fall → was herauskommen soll“; das Ergebnis, nicht die Logik
   Logik wird nur im Code geschrieben, der Code wird nach den Zeilen der Tabellen gebaut
↓
Modul: ein Geschäftsbereich mit eigenen Daten
   Wände: fasst fremde Blöcke und Daten nicht an; nach außen eine Tür und Ereignisse
   → eine Änderung innerhalb eines Moduls macht die Nachbarn nicht kaputt
↓
Connector: die Reihenfolge der Arbeit innerhalb eines Moduls
   ruft Blöcke der Reihe nach auf, gibt die Ausgabe des einen in die Eingabe des anderen
   entscheidet und tut selbst nichts; Abläufe vermischen sich nicht miteinander
   → alle Verbindungen sind an einer Stelle sichtbar, nicht in Funktionen versteckt
↓
Block: eine Logik, eine Phrase ohne „und“
   ├─ Entscheidungsblock: denkt nur, geht nicht nach außen
   └─ Aktionsblock: geht nur nach außen, entscheidet nichts
   ein Block ruft keinen Block auf; ein neuer Fall - ein neuer Block, kein Zweig und kein Flag
   → ein Block ändert sich getrennt, die Nachbarn merken es nicht
↓
Bibliothek: Werte, die ein Mensch ändert, ohne Logik
Gemeinsamer Block: Technik für alle, ohne geschäftliche Bedeutung
   → ein Wert und Technik leben an einem Ort
```

Für jede Schicht ist im Voraus festgehalten, wie sie wächst: Auf jedes „Neues kommt hinzu“ gibt es eine Antwort, wohin es gehört, und was kaputtgeht, wenn man es anders ablegt. Hat ein Verbot gegriffen - Stopp: zuerst der Umbau als eigener Schritt, dann kommt das Neue in das Reparierte. Über einem Problem wird nicht gebaut: weder Kopien noch Flicken.

## Warum so selten so geschrieben wird

So entstehen mehr Schichten, mehr Dateien und mehr Zeilen. Ein Entwickler kennt sein Projekt, und für ihn ist es einfacher, kürzer zu schreiben:

- an einer Stelle im Code sowohl eine Entscheidung treffen als auch gleich in die Datenbank oder zu einem externen Dienst gehen;
- für einen neuen Fall eine Bedingung in das einbauen, was schon funktioniert, statt etwas Neues anzulegen;
- gleichen Code nicht sofort an eine gemeinsame Stelle auslagern, sondern erst, wenn er sich mehrmals wiederholt hat;
- die benötigten Daten direkt aus einem benachbarten Teil der Anwendung nehmen;
- die Reihenfolge der Arbeit nicht gesondert auslagern: Eine Funktion ruft die nächste selbst auf.

Für einen Menschen ist das bequem: weniger Code, schnelleres Ergebnis, und wo was liegt, weiß er.

Die KI kennt das Projekt nicht. In jeder Session liest sie den Code neu und sieht nur einen Teil davon. Kurzen Code, in dem innen alles zusammenhängt, ändert sie blind und trifft dabei Benachbartes. Eine Schicht mit einer einzigen Aufgabe lässt sich dagegen korrigieren, ohne den Rest zu kennen. Die Zahl der Schichten stört die KI nicht. Wiederholungen stören.

## Wer das hält

**Die Code-Karte.** Sie ist entstanden, als sichtbar wurde: Schichten ohne Bart können trotzdem mit Kopien wuchern. Die Karte ist ein Verzeichnis aller Blöcke und Abläufe der Anwendung mit ihrem Zweck. Sie wird von einem Skript aus den Dateiköpfen gesammelt und aktualisiert, nicht von der KI: Das sind 0 Tokens. Der Entwickler öffnet sie, bevor er Code schreibt:

- eine solche Funktion gibt es schon - er ruft sie auf, statt eine zweite zu schreiben;
- es gibt eine ähnliche - er hängt sich nicht an sie an, sondern prüft, ob man die vorhandene so zerlegt, dass sich beide nicht gegenseitig stören.

Kontext bei der Suche zu sparen ist auch ein Nutzen der Karte, aber ein zweiter und schwacher. Die Hauptsache - es gibt keine überflüssigen Klone, und es ist sichtbar, was sich vereinfachen lässt.

**Das Team.**

- **Der Entwickler** nennt vor dem Code die Schichten, die er anfasst, und geht ihre Regeln durch.
- **Der Linter** zählt maschinell, was sich zählen lässt: Eine Entscheidung geht nicht nach außen, ein Block ruft keinen Block auf, im Connector gibt es kein „wenn“, es gibt keine Kopien.
- **Der Bartjäger** urteilt dort, wo ein Merkmal falsch sein kann: Er geht die Warnungen des Linters durch und prüft neuen Code auf Wiederholung.
- **Der Prüfer** schaut sich an, was die Maschine nicht zählt.

Karte, Linter und Bartjäger sind nur Werkzeuge. Sie prüfen, dass die Art, Code zu bauen, eingehalten wird, und ersetzen sie selbst nicht.

## Wo das liegt

- Regeln für das Schreiben von Code - `team/code-rules-template.md` (Einstieg) und seine Teile daneben, ein ausgefülltes Beispiel - `team/code-rules-example.md`.
- „The root, not on top“ - `team/architecture-canon.md`, Abschnitt 9.
- Funktionale Spezifikation - `team/functional-spec-template.md`.
- Linter, Sperre, Code-Karte - `team/tools/`.
- Bartjäger - `team/roles/beard-hunter.md`.
