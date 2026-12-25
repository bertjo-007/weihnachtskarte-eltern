# Weihnachtskarte für die Eltern

Eine HTML-Datei, läuft ohne Internet auf Laptop und Handy. Three.js, alles prozedural gebaut.

## Drehbuch
1. **Couvert** auf dem Holztisch, rotes Wachssiegel, Tannenzweige, Zimtsterne. Antippen → Siegel bricht, Lasche geht auf, Brief steigt heraus und faltet sich auf.
2. **Brief** lesen, dann Knopf «In die Küche».
3. **Wirbel** (ca. 8 s): Wind reisst alles mit, Flug durch einen Strudel aus Schnee, Hörnli, Käse, Kugeln.
4. **Küche** (ca. 80 s), das Gericht kocht sich selbst:
   Hörnli al dente kochen → Schinken und Zwiebeln schneiden → anbraten → in die Form → Guss (Eier, Rahm, Milch) → Käse reiben → 200 °C backen → servieren.
5. **Schluss** am gedeckten Tisch mit Einladung.

## Rezeptgrundlage
SRF Hörnli-Gratin (4 Personen): 300–350 g Hörnli, 200 g Schinkenwürfeli, 2 Zwiebeln, 1 Ei, 4 dl Rahm, 2 dl Milch, Bergkäse, Ofen 200 °C.

## Technik
- Alles ist eine reine Funktion der Zeit, darum lässt sich jede Stelle anspringen (`KARTE.seek('kueche', 45)` in der Konsole).
- Eigene Nachbearbeitung: Umgebungsverdeckung, Tiefenschärfe, Glühen, Wirbelverzerrung.
- Auflösung passt sich der Geräteleistung an.
