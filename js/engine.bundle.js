/* Österreich 2040 – Spiellogik (gebündelt) */
(function(){var defs={},cache={};
defs["./data"]=function(module,exports,require){
// Spieldaten: Ministerien, Projekte, Ereignisse, Missionen
// Alle Zahlen sind Spielwerte. 1 EE (Energieeinheit) ≈ 100 MW Leistung im Jahresmittel.

const MINISTRIES = [
  { id: 'kanzler', name: 'Bundeskanzleramt', title: 'Bundeskanzler/in & Energie', color: '#17212B', icon: 'kanzler',
    desc: 'Du führst die Regierung: Gesamtstrategie, Prioritäten, Koordination der Ministerien.',
    ability: { id: 'prioritaet', name: 'Regierungspriorität', desc: 'Einmal pro Spiel: Ein beantragtes Projekt überspringt die Kabinettsabstimmung und wird doppelt so schnell gebaut.', target: 'project' },
    intel: ['Die EU prüft Österreich: Erneuerbaren-Anteil ≥ 70 % und CO₂-Index ≤ 65 gelten als Erfolg.', 'Du kannst einen Regierungsschwerpunkt setzen. Projekte im Schwerpunkt werden 25 % schneller gebaut.'] },
  { id: 'solar', name: 'Solarministerium', title: 'Solarminister/in', color: '#B88A00', icon: 'solar',
    desc: 'Photovoltaik: Standorte prüfen, Erträge berechnen, Solarprojekte beantragen.',
    ability: { id: 'dachoffensive', name: 'Dachoffensive', desc: 'Sofort +3 EE Solarleistung auf öffentlichen Dächern (kostet 1 Mrd €).' },
    intel: ['Die Sonneneinstrahlung ist im Osten und Süden Österreichs am höchsten (Burgenland, Südsteiermark, Kärnten).', 'Bei einer Dunkelflaute liefert PV kaum Strom – Speicher müssen vorher voll sein.'] },
  { id: 'wind', name: 'Windministerium', title: 'Windminister/in', color: '#0B8597', icon: 'wind',
    desc: 'Windkraft: Windgeschwindigkeiten vergleichen, Windparks planen, Wetter beachten.',
    ability: { id: 'repowering', name: 'Repowering-Sofortprogramm', desc: 'Alte Windräder werden durch stärkere ersetzt: +15 % Windleistung (mind. +2 EE).' },
    intel: ['Du hast Zugang zum Wetterdienst und erhältst Vorwarnungen zu Windflauten und Stürmen. Gib sie weiter!', 'Die besten Windstandorte liegen im Osten: Parndorfer Platte und Weinviertel.'] },
  { id: 'wasser', name: 'Wasserkraftministerium', title: 'Wasserkraftminister/in', color: '#1C5FA8', icon: 'wasser',
    desc: 'Wasserkraft: Wassermengen analysieren, Turbinen wählen, Gewässer schützen.',
    ability: { id: 'spitzenlast', name: 'Spitzenlastbetrieb', desc: 'Speicherseen öffnen: +25 % Wasserkraft für 90 Sekunden.' },
    intel: ['Wasserkraft liefert ca. 60 % des österreichischen Stroms – sie hängt aber von Niederschlag ab.', 'Bei Trockenheit sinkt die Produktion der Laufkraftwerke deutlich.'] },
  { id: 'speicher', name: 'Speicherministerium', title: 'Speicherminister/in', color: '#4E8A12', icon: 'speicher',
    desc: 'Speicher: Laden, Reserve halten oder einspeisen. Du entscheidest, wann Energie fließt.',
    ability: { id: 'turbo', name: 'Turbinen-Vollast', desc: 'Doppelte Speicherleistung für 90 Sekunden.' },
    intel: ['Speicher erzeugen keine Energie – sie verschieben sie zeitlich. Lade sie bei Überschuss!', 'Halte Kontakt zum Windministerium: Es erfährt Flauten früher als du.'] },
  { id: 'netz', name: 'Netzministerium', title: 'Netzminister/in', color: '#C2410C', icon: 'netz',
    desc: 'Stromnetz: Engpässe erkennen, Anlagen anschließen, Leitungen reparieren, Blackouts verhindern.',
    ability: { id: 'notschaltung', name: 'Notschaltung', desc: 'Alle beschädigten Leitungen werden sofort umgeschaltet, Netzstabilität +10.' },
    intel: ['Die Salzburgleitung (Salzburg–Linz) ist seit Jahren einer der größten Engpässe.', 'Neue Kraftwerke belasten die Leitung, an die sie angeschlossen werden. Prüfe Last + Zusatz ≤ Kapazität.'] },
  { id: 'finanzen', name: 'Finanzministerium', title: 'Finanzminister/in', color: '#7D5A1E', icon: 'finanzen',
    desc: 'Staatsbudget: Anträge prüfen, finanzieren oder ablehnen, Schulden vermeiden.',
    ability: { id: 'eufoerderung', name: 'EU-Fördermittel', desc: 'Einmal pro Spiel: +4 Mrd € aus dem EU-Klimafonds.' },
    intel: ['Zu Beginn jeder neuen Regierungsperiode gibt es eine Budgettranche.', 'Vergleiche Kosten pro Wirkung (z. B. Mrd € pro EE). Nicht alles ist gleich effizient.'] },
  { id: 'umwelt', name: 'Umweltministerium', title: 'Umweltminister/in', color: '#2B7A4B', icon: 'umwelt',
    desc: 'Umwelt & CO₂: Standorte prüfen, Naturschutz sichern, CO₂ senken.',
    ability: { id: 'klimarat', name: 'Klimarat der Bürger', desc: 'Akzeptanz +6, Zufriedenheit +3.' },
    intel: ['Geheim: Das Hochmoor im Ennstal ist Natura-2000-Schutzgebiet.', 'Geheim: Im Nationalpark Hohe Tauern sind Windparks verboten.', 'Geheim: Die Ybbs-Restrecke ist eine der letzten frei fließenden Strecken – wichtig für Fische (Huchen).'] },
  { id: 'industrie', name: 'Industrieministerium', title: 'Industrieminister/in', color: '#5C6B7A', icon: 'industrie',
    desc: 'Industrie: Energiebedarf analysieren, Effizienz steigern, Produktionsausfälle verhindern.',
    ability: { id: 'lastabwurf', name: 'Industrieller Lastabwurf', desc: 'Strombedarf −6 EE für 90 Sekunden (kostet 0,5 Mrd € Produktionsausfall).' },
    intel: ['Die Industrie verbraucht rund ein Drittel der Energie in Österreich.', 'Mit Lastmanagement kann die Industrie ihren Verbrauch kurzfristig senken – das kostet aber Produktion.'] },
  { id: 'krise', name: 'Krisenministerium', title: 'Krisenminister/in', color: '#C8102E', icon: 'krise',
    desc: 'Versorgungssicherheit: Krisen analysieren, Notfallstufen setzen, kritische Infrastruktur schützen.',
    ability: { id: 'notfallplan', name: 'Notfallplan aktivieren', desc: 'Nur während einer Krise: Krisenfortschritt +25 %, Schaden halbiert.' },
    intel: ['Notfallstufen senken den Verbrauch (Rationierung), verärgern aber die Bevölkerung.', 'Fällt die Netzstabilität unter 15 % bei Strommangel, droht ein Blackout.'] },
  { id: 'waerme', name: 'Wärmeministerium', title: 'Wärmeminister/in', color: '#C2255C', icon: 'waerme',
    desc: 'Heizung & Wärme: Wärmepumpen, Fernwärme, Heizsysteme vergleichen.',
    ability: { id: 'abwaerme', name: 'Abwärme-Offensive', desc: 'Industrieabwärme ins Fernwärmenetz: Wärme-CO₂ dauerhaft −3.' },
    intel: ['Eine Wärmepumpe macht aus 1 kWh Strom etwa 3–4 kWh Wärme (COP 3–4).', 'Wärmepumpen erhöhen den Strombedarf leicht, senken aber CO₂ stark.'] },
  { id: 'komm', name: 'Kommunikationsministerium', title: 'Kommunikationsminister/in', color: '#0E8A6B', icon: 'komm',
    desc: 'Bevölkerung: informieren, Proteste verstehen, Akzeptanz steigern.',
    ability: { id: 'pressekonferenz', name: 'Pressekonferenz', desc: 'Zufriedenheit +6, Akzeptanz +4, ein Protest endet.' },
    intel: ['Liegt die Akzeptanz unter 40 %, entstehen bei neuen Anlagen leicht Proteste.', 'Transparente, ehrliche Informationen wirken besser als Versprechen.'] },
  { id: 'verkehr', name: 'Verkehrsministerium', title: 'Verkehrsminister/in', color: '#3B5BDB', icon: 'verkehr',
    desc: 'Verkehr: Elektromobilität, Ladeinfrastruktur, Bahn ausbauen.',
    ability: { id: 'smartcharging', name: 'Smart Charging', desc: 'E-Autos laden zeitversetzt: Strombedarf −4 EE für 120 Sekunden.' },
    intel: ['Elektromotoren wandeln rund 80–90 % der Energie in Bewegung um, Verbrenner nur 25–35 %.', 'Mehr E-Autos = mehr Strombedarf, aber deutlich weniger CO₂.'] },
  { id: 'gebaeude', name: 'Gebäudeministerium', title: 'Wohnungs- & Gebäudeminister/in', color: '#9C36B5', icon: 'gebaeude',
    desc: 'Haushalte & Gebäude: sanieren, dämmen, Energie sparen, Haushalte schützen.',
    ability: { id: 'sanierungsbonus', name: 'Sanierungsbonus', desc: 'Strombedarf dauerhaft −2 EE (kostet 1 Mrd €).' },
    intel: ['Jede eingesparte Einheit muss weder erzeugt, noch gespeichert, noch transportiert werden.', 'Ungedämmte Altbauten verlieren ein Vielfaches an Wärme gegenüber sanierten Gebäuden.'] },
  { id: 'forschung', name: 'Forschungsministerium', title: 'Forschungsminister/in', color: '#6741D9', icon: 'forschung',
    desc: 'Innovation: Technologien bewerten, Forschung finanzieren, neue Projekte freischalten.',
    ability: { id: 'durchbruch', name: 'Forschungsdurchbruch', desc: 'Alle Forschungsprojekte sind sofort abgeschlossen – ihre Technologien werden freigeschaltet.' },
    intel: ['Forschungsprojekte schalten neue Projekte für andere Ministerien frei.', 'Grüner Wasserstoff ist wertvoll, aber verlustreich: Strom → H₂ → Strom ≈ 30–40 % Wirkungsgrad.'] }
];

// Reihenfolge der Vergabe: Die ersten 10 sind die Kernministerien
const PRIORITY_ORDER = ['kanzler', 'solar', 'wind', 'wasser', 'speicher', 'netz', 'finanzen', 'umwelt', 'industrie', 'krise', 'waerme', 'komm', 'verkehr', 'gebaeude', 'forschung'];
const FALLBACK = { waerme: 'umwelt', komm: 'kanzler', verkehr: 'industrie', gebaeude: 'krise', forschung: 'kanzler' };

// Projekte
// effects: solar/wind/hydro/bio/fossil (Leistung EE), storage (Kapazität), power (Speicherleistung), gridCap, lines {L3:+12},
// stability, demand, heat, traffic, industry (CO₂-Anteile), satisfaction, acceptance, budget, solarF (Faktor)
// lineAdd: zusätzliche Belastung einer Leitung durch Einspeisung
// needs: Genehmigungen; big: Kabinettsabstimmung nötig; unlock: 'start' | 'analysis' | 'research:<id>' | 'alt'
const P = (o) => Object.assign({ needs: ['finanzen'], big: false, unlock: 'start', build: 35, lineAdd: {}, site: null }, o);

const PROJECTS = [
  // SOLAR
  P({ id: 'pv_pannonia', owner: 'solar', name: 'PV-Park Pannonia', cat: 'erzeugung', map: 'solar', cost: 2, effects: { solar: 9 }, lineAdd: { L6: 4 }, needs: ['finanzen', 'netz', 'umwelt'], unlock: 'analysis', site: { name: 'Seewinkel-Randgebiet (Burgenland)', ll: [16.95, 47.78], info: 'Ackerflächen niedriger Bonität, hohe Einstrahlung.', flawed: false }, desc: 'Großer Freiflächenpark am sonnigsten Standort Österreichs.' }),
  P({ id: 'pv_agri', owner: 'solar', name: 'Agri-PV Weinviertel', cat: 'erzeugung', map: 'solar', cost: 2, effects: { solar: 6, satisfaction: 1 }, lineAdd: { L5: 3 }, needs: ['finanzen', 'netz', 'umwelt'], site: { name: 'Weinviertel (NÖ)', ll: [16.1, 48.55], info: 'Doppelnutzung: Landwirtschaft unter aufgeständerten Modulen.', flawed: false }, desc: 'Strom und Landwirtschaft auf derselben Fläche.' }),
  P({ id: 'pv_dach', owner: 'solar', name: 'PV-Dachprogramm Städte', cat: 'erzeugung', map: 'solar', cost: 1.5, effects: { solar: 4, satisfaction: 2 }, needs: ['finanzen'], build: 30, site: { name: 'Landeshauptstädte', ll: [14.29, 48.31], info: 'Dächer öffentlicher Gebäude, keine neue Fläche nötig.', flawed: false }, desc: 'Solaranlagen auf Schulen, Hallen und Ämtern.' }),
  P({ id: 'pv_ennstal', owner: 'solar', name: 'Solarpark Ennstal-Hochmoor', cat: 'erzeugung', map: 'solar', cost: 1.5, effects: { solar: 6 }, lineAdd: { L11: 3 }, needs: ['finanzen', 'netz', 'umwelt'], site: { name: 'Ennstal (Steiermark)', ll: [14.1, 47.53], info: 'Große ebene Fläche, günstiger Pachtpreis.', flawed: true, reason: 'Hochmoor = Natura-2000-Schutzgebiet. Moore speichern viel CO₂.' }, desc: 'Günstige Fläche – aber ist der Standort geeignet?' }),
  P({ id: 'pv_gewerbe', owner: 'solar', name: 'Solarpark Gewerbegebiet Liezen', cat: 'erzeugung', map: 'solar', cost: 1.5, effects: { solar: 5 }, lineAdd: { L11: 2 }, needs: ['finanzen', 'netz'], unlock: 'alt', site: { name: 'Gewerbegebiet Liezen', ll: [14.25, 47.57], info: 'Bereits versiegelte Flächen und Hallendächer.', flawed: false }, desc: 'Alternativstandort ohne Naturschutzkonflikt.' }),
  P({ id: 'pv_floating', owner: 'solar', name: 'Floating-PV auf Stauseen', cat: 'erzeugung', map: 'solar', cost: 2.5, effects: { solar: 6 }, lineAdd: { L2: 3 }, needs: ['finanzen', 'netz', 'umwelt'], unlock: 'research:fo_perowskit', site: { name: 'Speicherseen Tirol', ll: [11.8, 47.2], info: 'Schwimmende Module, Wasser kühlt die Module.', flawed: false }, desc: 'Neue Technologie aus der Forschung.' }),
  // WIND
  P({ id: 'w_parndorf2', owner: 'wind', name: 'Windpark Parndorfer Platte II', cat: 'erzeugung', map: 'wind', cost: 3, effects: { wind: 12 }, lineAdd: { L6: 6 }, needs: ['finanzen', 'netz', 'umwelt'], big: true, unlock: 'analysis', build: 45, site: { name: 'Parndorfer Platte (Burgenland)', ll: [16.95, 48.03], info: 'Mittlere Windgeschwindigkeit 6,8 m/s in Nabenhöhe.', flawed: false }, desc: 'Großwindpark am besten Windstandort.' }),
  P({ id: 'w_weinviertel', owner: 'wind', name: 'Windpark Weinviertel Nord', cat: 'erzeugung', map: 'wind', cost: 2.5, effects: { wind: 8 }, lineAdd: { L5: 4 }, needs: ['finanzen', 'netz', 'umwelt'], build: 40, site: { name: 'Weinviertel Nord', ll: [16.55, 48.72], info: 'Mittlerer Wind 6,2 m/s.', flawed: false }, desc: 'Ausbau bestehender Windregion.' }),
  P({ id: 'w_tauern', owner: 'wind', name: 'Windpark Hohe Tauern', cat: 'erzeugung', map: 'wind', cost: 3, effects: { wind: 10 }, lineAdd: { L9: 5 }, needs: ['finanzen', 'netz', 'umwelt'], big: true, build: 45, site: { name: 'Hohe Tauern (Salzburg)', ll: [12.6, 47.1], info: 'Starke Gipfelwinde, 7,5 m/s.', flawed: true, reason: 'Nationalpark Hohe Tauern – Windkraft verboten, Steinadler-Lebensraum.' }, desc: 'Starker Wind – aber wo genau?' }),
  P({ id: 'w_gleinalm', owner: 'wind', name: 'Windpark Gleinalm', cat: 'erzeugung', map: 'wind', cost: 2.5, effects: { wind: 7 }, lineAdd: { L11: 3 }, needs: ['finanzen', 'netz', 'umwelt'], unlock: 'alt', build: 40, site: { name: 'Gleinalm (Steiermark)', ll: [15.05, 47.25], info: 'Bestehender Windstandort, 6,5 m/s, kein Schutzgebiet.', flawed: false }, desc: 'Alternative außerhalb des Nationalparks.' }),
  P({ id: 'w_repower', owner: 'wind', name: 'Repowering Altanlagen', cat: 'erzeugung', map: 'wind', cost: 1.5, effects: { wind: 5 }, lineAdd: { L6: 2 }, needs: ['finanzen'], build: 30, site: { name: 'Bestehende Windparks', ll: [16.75, 47.92], info: 'Alte 2-MW-Anlagen werden durch 6-MW-Anlagen ersetzt.', flawed: false }, desc: 'Mehr Leistung auf derselben Fläche.' }),
  // WASSER
  P({ id: 'h_turbinen', owner: 'wasser', name: 'Donau: neue Turbinen', cat: 'erzeugung', map: 'hydro', cost: 2, effects: { hydro: 4 }, needs: ['finanzen', 'umwelt'], unlock: 'analysis', site: { name: 'Donaukraftwerke', ll: [15.3, 48.2], info: 'Modernere Kaplan-Turbinen mit höherem Wirkungsgrad.', flawed: false }, desc: 'Mehr Strom aus bestehender Anlage.' }),
  P({ id: 'h_inn', owner: 'wasser', name: 'Laufkraftwerk Inn-Ausbau', cat: 'erzeugung', map: 'hydro', cost: 2.5, effects: { hydro: 5 }, lineAdd: { L2: 3 }, needs: ['finanzen', 'netz', 'umwelt'], build: 40, site: { name: 'Oberes Inntal', ll: [10.7, 47.15], info: 'Bestehende Staustufe, mit Fischaufstieg geplant.', flawed: false }, desc: 'Ausbau mit Fischaufstiegshilfe.' }),
  P({ id: 'h_ybbs', owner: 'wasser', name: 'Kleinkraftwerk Ybbs-Restrecke', cat: 'erzeugung', map: 'hydro', cost: 1.5, effects: { hydro: 3 }, needs: ['finanzen', 'umwelt'], site: { name: 'Ybbs (NÖ)', ll: [14.95, 47.95], info: 'Günstig zu bauen, kurze Bauzeit.', flawed: true, reason: 'Letzte freie Fließstrecke – Laichplatz des gefährdeten Huchens.' }, desc: 'Günstig – aber ökologisch heikel?' }),
  P({ id: 'h_revital', owner: 'wasser', name: 'Fischaufstiege & Revitalisierung', cat: 'gesellschaft', map: 'hydro', cost: 1, effects: { hydro: 1, acceptance: 5, satisfaction: 2 }, needs: ['finanzen', 'umwelt'], unlock: 'alt', build: 30, site: { name: 'Ybbs & Traun', ll: [14.8, 47.9], info: 'Durchgängige Flüsse, moderne Turbinen.', flawed: false }, desc: 'Natur und Wasserkraft versöhnen.' }),
  P({ id: 'h_kaunertal', owner: 'wasser', name: 'Pumpspeicher Kaunertal', cat: 'speicher', map: 'storage', cost: 4, effects: { storage: 14, power: 5, hydro: 2 }, lineAdd: { L1: 2 }, needs: ['finanzen', 'netz', 'umwelt'], big: true, build: 50, site: { name: 'Kaunertal (Tirol)', ll: [10.75, 47.05], info: 'Hoher Höhenunterschied, großer Speichersee.', flawed: false }, desc: 'Großer Wasserspeicher: Pumpt bei Überschuss, liefert bei Mangel.' }),
  // SPEICHER
  P({ id: 's_wien', owner: 'speicher', name: 'Großbatterie Wien', cat: 'speicher', map: 'storage', cost: 2, effects: { storage: 8, power: 4, stability: 4 }, needs: ['finanzen', 'netz'], build: 30, site: { name: 'Wien-Simmering', ll: [16.5, 48.2], info: 'Lithium-Ionen, 90 % Wirkungsgrad, sehr schnelle Reaktion.', flawed: false }, desc: 'Schneller Stabilisator fürs Netz.' }),
  P({ id: 's_burgenland', owner: 'speicher', name: 'Batteriepark Burgenland', cat: 'speicher', map: 'storage', cost: 2, effects: { storage: 10, power: 5, stability: 3 }, lineAdd: { L6: -3 }, needs: ['finanzen', 'netz'], unlock: 'analysis', build: 30, site: { name: 'Neben Windpark Parndorf', ll: [16.75, 48.05], info: 'Speichert Windstrom direkt vor Ort und entlastet die Leitung.', flawed: false }, desc: 'Speicher direkt bei den Windparks.' }),
  P({ id: 's_limberg', owner: 'speicher', name: 'Pumpspeicher Limberg III', cat: 'speicher', map: 'storage', cost: 3.5, effects: { storage: 14, power: 6, stability: 3 }, lineAdd: { L9: 2 }, needs: ['finanzen', 'netz', 'umwelt'], big: true, build: 45, site: { name: 'Kaprun (Salzburg)', ll: [12.75, 47.3], info: 'Unterirdischer Ausbau bestehender Speicherseen.', flawed: false }, desc: 'Langzeitspeicher mit ca. 80 % Wirkungsgrad.' }),
  P({ id: 's_h2', owner: 'speicher', name: 'Wasserstoff-Speicher', cat: 'speicher', map: 'storage', cost: 3, effects: { storage: 12, power: 3 }, needs: ['finanzen', 'netz'], unlock: 'research:fo_h2', build: 40, site: { name: 'Gasspeicher Haidach (OÖ)', ll: [13.1, 48.05], info: 'Saisonaler Speicher, Wirkungsgrad nur 30–40 %.', flawed: false }, desc: 'Speichert Sommerstrom für den Winter.' }),
  // NETZ
  P({ id: 'n_salzburg', owner: 'netz', name: 'Salzburgleitung 380 kV', cat: 'netz', map: 'grid', cost: 3, effects: { lines: { L3: 12 }, gridCap: 8, stability: 4 }, needs: ['finanzen', 'umwelt'], big: true, build: 45, desc: 'Schließt die Lücke im 380-kV-Ring zwischen Salzburg und Linz.' }),
  P({ id: 'n_koralm', owner: 'netz', name: 'Netzausbau Koralm', cat: 'netz', map: 'grid', cost: 2.5, effects: { lines: { L8: 9 }, gridCap: 5, stability: 2 }, needs: ['finanzen', 'umwelt'], build: 40, desc: 'Verstärkt die Verbindung Graz–Klagenfurt.' }),
  P({ id: 'n_burgenland', owner: 'netz', name: 'Netzring Burgenland', cat: 'netz', map: 'grid', cost: 2, effects: { lines: { L6: 9, L12: 7 }, gridCap: 5 }, needs: ['finanzen'], build: 35, desc: 'Bringt Wind- und Sonnenstrom aus dem Osten in die Städte.' }),
  P({ id: 'n_tauern', owner: 'netz', name: 'Tauern-Querverbindung', cat: 'netz', map: 'grid', cost: 2, effects: { lines: { L9: 8, L10: 5 }, gridCap: 4 }, needs: ['finanzen', 'umwelt'], build: 35, desc: 'Verbindet die Speicher im Süden besser.' }),
  P({ id: 'n_smart', owner: 'netz', name: 'Smart-Grid-Leitwarte', cat: 'netz', map: 'grid', cost: 1.5, effects: { stability: 8, gridCap: 3 }, needs: ['finanzen'], build: 30, desc: 'Digitale Steuerung: Lasten werden automatisch verteilt.' }),
  // INDUSTRIE
  P({ id: 'i_abwaerme', owner: 'industrie', name: 'Abwärmenutzung Stahlwerk', cat: 'effizienz', map: 'eff', cost: 1.5, effects: { demand: -3, industry: -2 }, needs: ['finanzen'], unlock: 'analysis', build: 30, site: { name: 'Linz', ll: [14.35, 48.28] }, desc: 'Abwärme wird genutzt statt in die Luft geblasen.' }),
  P({ id: 'i_motoren', owner: 'industrie', name: 'Effiziente Industriemotoren', cat: 'effizienz', map: 'eff', cost: 1, effects: { demand: -3 }, needs: ['finanzen'], build: 25, site: { name: 'Industriegebiete', ll: [15.2, 47.4] }, desc: 'Motoren mit höherem Wirkungsgrad sparen dauerhaft Strom.' }),
  P({ id: 'i_stahl', owner: 'industrie', name: 'Grüner Stahl (Wasserstoff)', cat: 'effizienz', map: 'eff', cost: 4, effects: { industry: -8, demand: 4 }, needs: ['finanzen', 'umwelt'], big: true, unlock: 'research:fo_h2', build: 45, site: { name: 'Donawitz', ll: [15.05, 47.38] }, desc: 'Stahl mit Wasserstoff statt Koks – braucht aber viel Strom.' }),
  P({ id: 'i_pvdach', owner: 'industrie', name: 'PV auf Industriehallen', cat: 'erzeugung', map: 'solar', cost: 1.5, effects: { solar: 3 }, needs: ['finanzen'], build: 30, site: { name: 'Industrieviertel', ll: [16.2, 47.85] }, desc: 'Große Dachflächen werden zu Kraftwerken.' }),
  // GEBÄUDE
  P({ id: 'g_sanierung', owner: 'gebaeude', name: 'Thermische Sanierung Altbau', cat: 'waerme', map: 'eff', cost: 2.5, effects: { demand: -3, heat: -4, satisfaction: 2 }, needs: ['finanzen'], build: 35, site: { name: 'Wien & Graz', ll: [16.3, 48.25] }, desc: 'Dämmung, neue Fenster: weniger Heizenergie.' }),
  P({ id: 'g_smartmeter', owner: 'gebaeude', name: 'Smart-Meter & Lastverschiebung', cat: 'effizienz', map: 'eff', cost: 1, effects: { demand: -2, stability: 2 }, needs: ['finanzen'], build: 25, site: { name: 'Alle Bundesländer', ll: [14.9, 47.9] }, desc: 'Haushalte verbrauchen dann, wenn Strom reichlich ist.' }),
  P({ id: 'g_bonus', owner: 'gebaeude', name: 'Sozialer Energiebonus', cat: 'gesellschaft', map: 'gov', cost: 1.5, effects: { satisfaction: 6 }, needs: ['finanzen'], build: 20, desc: 'Schützt einkommensschwache Haushalte vor hohen Kosten.' }),
  P({ id: 'g_beratung', owner: 'gebaeude', name: 'Energieberatung für Haushalte', cat: 'effizienz', map: 'eff', cost: 0.5, effects: { demand: -1, acceptance: 3 }, needs: ['finanzen'], build: 20, desc: 'Kostenlose Beratung: Energiefresser finden.' }),
  // WÄRME
  P({ id: 'wa_wp', owner: 'waerme', name: 'Wärmepumpen-Offensive', cat: 'waerme', map: 'heat', cost: 2, effects: { heat: -7, demand: 2, satisfaction: 2 }, needs: ['finanzen'], unlock: 'analysis', build: 35, site: { name: 'Einfamilienhäuser', ll: [15.8, 47.6] }, desc: 'Ölkessel raus, Wärmepumpen rein (COP ≈ 3,5).' }),
  P({ id: 'wa_geo', owner: 'waerme', name: 'Tiefen-Geothermie Wien', cat: 'waerme', map: 'heat', cost: 3, effects: { heat: -6 }, needs: ['finanzen', 'umwelt'], big: true, build: 45, site: { name: 'Wien-Aspern', ll: [16.5, 48.23] }, desc: 'Heißes Tiefenwasser speist das Fernwärmenetz.' }),
  P({ id: 'wa_kessel', owner: 'waerme', name: 'Gaskessel-Tauschprämie', cat: 'waerme', map: 'heat', cost: 1.5, effects: { heat: -4, satisfaction: 1 }, needs: ['finanzen'], build: 30, desc: 'Förderung für den Umstieg auf erneuerbare Heizungen.' }),
  P({ id: 'wa_nahwaerme', owner: 'waerme', name: 'Biomasse-Nahwärme', cat: 'waerme', map: 'heat', cost: 1.5, effects: { heat: -3, bio: 1 }, needs: ['finanzen', 'umwelt'], build: 30, site: { name: 'Ländliche Gemeinden', ll: [13.9, 47.0] }, desc: 'Hackschnitzel aus regionaler Forstwirtschaft.' }),
  // VERKEHR
  P({ id: 'v_laden', owner: 'verkehr', name: 'Schnellladenetz Autobahnen', cat: 'verkehr', map: 'traffic', cost: 1.5, effects: { traffic: -4, demand: 2 }, needs: ['finanzen', 'netz'], build: 30, site: { name: 'A1 & A2', ll: [15.0, 48.12] }, desc: 'Alle 50 km Schnelllader.' }),
  P({ id: 'v_bus', owner: 'verkehr', name: 'E-Busse für alle Städte', cat: 'verkehr', map: 'traffic', cost: 1.5, effects: { traffic: -3, demand: 1, satisfaction: 2 }, needs: ['finanzen'], build: 30, site: { name: 'Landeshauptstädte', ll: [13.04, 47.75] }, desc: 'Leise und emissionsfrei.' }),
  P({ id: 'v_bahn', owner: 'verkehr', name: 'Güter auf die Schiene', cat: 'verkehr', map: 'traffic', cost: 3, effects: { traffic: -6, demand: 2 }, needs: ['finanzen', 'umwelt'], big: true, build: 45, site: { name: 'Brenner-Korridor', ll: [11.45, 47.1] }, desc: 'LKW-Transit auf die elektrische Bahn verlagern.' }),
  P({ id: 'v_v2g', owner: 'verkehr', name: 'Bidirektionales Laden', cat: 'speicher', map: 'storage', cost: 1, effects: { storage: 6, power: 3 }, needs: ['finanzen'], unlock: 'research:fo_batterie', build: 25, desc: 'Geparkte E-Autos werden zu Netzspeichern.' }),
  // FINANZEN
  P({ id: 'f_anleihe', owner: 'finanzen', name: 'Grüne Staatsanleihe', cat: 'finanzen', map: 'gov', cost: 0, effects: { budget: 4, acceptance: -1 }, needs: [], big: true, build: 10, desc: 'Kredit für Klimaprojekte (+4 Mrd €), muss später zurückgezahlt werden.' }),
  P({ id: 'f_co2preis', owner: 'finanzen', name: 'Höherer CO₂-Preis', cat: 'finanzen', map: 'gov', cost: 0, effects: { budget: 3, heat: -2, traffic: -2, satisfaction: -4 }, needs: [], big: true, build: 10, desc: 'Fossile Energie wird teurer – Einnahmen +3 Mrd €, aber Unmut.' }),
  P({ id: 'f_subvention', owner: 'finanzen', name: 'Fossile Subventionen streichen', cat: 'finanzen', map: 'gov', cost: 0, effects: { budget: 2, satisfaction: -2, traffic: -1 }, needs: [], big: true, build: 10, desc: 'Steuervorteile für fossile Energie fallen weg.' }),
  // UMWELT
  P({ id: 'u_timelkam', owner: 'umwelt', name: 'Gaskraftwerk Timelkam stilllegen', cat: 'erzeugung', map: 'fossiloff', cost: 0.5, effects: { fossil: -12 }, needs: ['netz'], big: true, build: 30, site: { name: 'Timelkam (OÖ)', ll: [13.6, 48.0] }, desc: 'Weniger CO₂ – aber reicht die Versorgung ohne dieses Kraftwerk?' }),
  P({ id: 'u_mellach', owner: 'umwelt', name: 'Gaskraftwerk Mellach stilllegen', cat: 'erzeugung', map: 'fossiloff', cost: 0.5, effects: { fossil: -15 }, needs: ['netz'], big: true, build: 30, site: { name: 'Mellach (Steiermark)', ll: [15.48, 46.93] }, desc: 'Großer CO₂-Hebel. Nur sinnvoll, wenn genug Ersatz da ist.' }),
  P({ id: 'u_auen', owner: 'umwelt', name: 'Renaturierung Flussauen', cat: 'gesellschaft', map: 'eff', cost: 1, effects: { acceptance: 4, satisfaction: 2 }, needs: ['finanzen'], build: 25, site: { name: 'Donau-Auen', ll: [16.75, 48.13] }, desc: 'Hochwasserschutz und Natur – stärkt das Vertrauen.' }),
  // KANZLER
  P({ id: 'k_gesetz', owner: 'kanzler', name: 'Klimaschutzgesetz 2040', cat: 'gesellschaft', map: 'gov', cost: 0, effects: { acceptance: 5, stability: 2 }, needs: [], big: true, build: 10, desc: 'Verbindliche Ziele schaffen Planungssicherheit.' }),
  P({ id: 'k_ege', owner: 'kanzler', name: 'Energiegemeinschaften-Gesetz', cat: 'erzeugung', map: 'solar', cost: 0.5, effects: { solar: 3, satisfaction: 3, acceptance: 3 }, needs: ['finanzen'], build: 25, site: { name: 'Gemeinden', ll: [15.5, 48.0] }, desc: 'Bürger/innen teilen Strom aus gemeinsamen Anlagen.' }),
  P({ id: 'k_h2kw', owner: 'kanzler', name: 'Simmering auf Wasserstoff umrüsten', cat: 'erzeugung', map: 'fossiloff', cost: 3, effects: { fossil: -10, h2: 8 }, needs: ['finanzen', 'netz'], big: true, unlock: 'research:fo_h2', build: 45, site: { name: 'Wien-Simmering', ll: [16.43, 48.15] }, desc: 'Gaskraftwerk wird mit grünem Wasserstoff betrieben.' }),
  // KRISE
  P({ id: 'c_notstrom', owner: 'krise', name: 'Notstrom für Krankenhäuser', cat: 'gesellschaft', map: 'gov', cost: 1, effects: { resilience: 1, satisfaction: 2 }, needs: ['finanzen'], build: 25, desc: 'Blackouts richten weniger Schaden an.' }),
  P({ id: 'c_schwarzstart', owner: 'krise', name: 'Schwarzstart-Fähigkeit', cat: 'netz', map: 'grid', cost: 1, effects: { stability: 5, resilience: 1 }, needs: ['finanzen'], build: 25, desc: 'Kraftwerke können nach einem Blackout selbst wieder anfahren.' }),
  P({ id: 'c_reserve', owner: 'krise', name: 'Strategische Netzreserve', cat: 'netz', map: 'grid', cost: 1.5, effects: { power: 3, storage: 4, stability: 3 }, needs: ['finanzen', 'netz'], build: 30, desc: 'Reservekapazität für Notfälle.' }),
  // FORSCHUNG
  P({ id: 'fo_perowskit', owner: 'forschung', name: 'Forschung: Tandem-Solarzellen', cat: 'forschung', map: 'research', cost: 1, effects: { solarF: 0.1 }, needs: ['finanzen'], build: 30, desc: 'Höherer Wirkungsgrad (+10 % Solarertrag) und schaltet Floating-PV frei.' }),
  P({ id: 'fo_h2', owner: 'forschung', name: 'Forschung: Grüner Wasserstoff', cat: 'forschung', map: 'research', cost: 1.5, effects: {}, needs: ['finanzen'], build: 30, desc: 'Schaltet Wasserstoff-Speicher, grünen Stahl und H₂-Kraftwerk frei.' }),
  P({ id: 'fo_batterie', owner: 'forschung', name: 'Forschung: Feststoffbatterien', cat: 'forschung', map: 'research', cost: 1, effects: { storage: 3 }, needs: ['finanzen'], build: 30, desc: 'Mehr Speicherkapazität und bidirektionales Laden.' }),
  P({ id: 'fo_ki', owner: 'forschung', name: 'Forschung: KI-Netzprognose', cat: 'forschung', map: 'research', cost: 1, effects: { stability: 5 }, needs: ['finanzen'], build: 30, desc: 'Bessere Prognosen für Wind und Sonne.' }),
  // KOMMUNIKATION
  P({ id: 'ko_dialog', owner: 'komm', name: 'Bürgerdialog Energiewende', cat: 'gesellschaft', map: 'gov', cost: 0.5, effects: { acceptance: 6 }, needs: ['finanzen'], build: 20, desc: 'Infoabende in allen Bundesländern.' }),
  P({ id: 'ko_beteiligung', owner: 'komm', name: 'Bürgerbeteiligung an Windparks', cat: 'gesellschaft', map: 'gov', cost: 0.5, effects: { acceptance: 4, satisfaction: 2, protests: -1 }, needs: ['finanzen'], build: 20, desc: 'Anrainer verdienen am Windpark mit.' }),
  P({ id: 'ko_sparen', owner: 'komm', name: 'Kampagne „Jede kWh zählt“', cat: 'effizienz', map: 'gov', cost: 0.5, effects: { demand: -2, satisfaction: 1 }, needs: ['finanzen'], build: 20, desc: 'Informiert über einfache Energiespartipps.' })
];

// Persönliche Ministeriumsziele (sichtbar ab Start)
const MISSIONS = {
  kanzler: { text: 'Erneuerbaren-Anteil am Strom auf mindestens 70 % bringen.', key: 'renew70' },
  solar: { text: 'Solarleistung um mindestens 10 EE erhöhen.', key: 'solar10' },
  wind: { text: 'Windleistung um mindestens 10 EE erhöhen.', key: 'wind10' },
  wasser: { text: 'Ein Wasserkraftprojekt umsetzen, ohne ein Schutzgebiet zu zerstören.', key: 'hydroClean' },
  speicher: { text: 'Mindestens ein Speicherprojekt umsetzen und eine Krise mit Speicher überbrücken.', key: 'storage1' },
  netz: { text: 'Mindestens zwei Netzengpässe dauerhaft beseitigen.', key: 'grid2' },
  finanzen: { text: 'Mindestens 8 Mrd € investieren, ohne am Ende Schulden zu haben.', key: 'fin8' },
  umwelt: { text: 'CO₂-Index auf höchstens 65 senken.', key: 'co2_65' },
  industrie: { text: 'Ein Industrie-Effizienzprojekt umsetzen und keinen Blackout zulassen.', key: 'industry' },
  krise: { text: 'Netzstabilität am Ende mindestens 60 % – kein Blackout.', key: 'stable60' },
  waerme: { text: 'Wärme-CO₂ um mindestens 8 Punkte senken.', key: 'heat8' },
  komm: { text: 'Akzeptanz der Bevölkerung auf mindestens 65 % bringen.', key: 'accept65' },
  verkehr: { text: 'Verkehrs-CO₂ um mindestens 6 Punkte senken.', key: 'traffic6' },
  gebaeude: { text: 'Strombedarf durch Effizienz um mindestens 4 EE senken.', key: 'eff4' },
  forschung: { text: 'Mindestens zwei Forschungsprojekte abschließen.', key: 'research2' }
};

// Geheime Zusatzmissionen (ab 2. Regierungsrunde)
const SECRET_MISSIONS = [
  { key: 'approve3', text: 'Geheim: Genehmige oder prüfe mindestens 3 Anträge anderer Ministerien richtig.' },
  { key: 'msg3', text: 'Geheim: Schicke mindestens 3 Nachrichten an andere Ministerien, um Zusammenarbeit zu organisieren.' },
  { key: 'streak4', text: 'Geheim: Löse 4 Aufgaben hintereinander richtig.' },
  { key: 'vote2', text: 'Geheim: Nimm an mindestens 2 Kabinettsabstimmungen teil.' },
  { key: 'build1', text: 'Geheim: Bringe ein weiteres eigenes Projekt bis zur Fertigstellung.' },
  { key: 'crisis2', text: 'Geheim: Löse mindestens 2 Krisenaufgaben richtig.' }
];

// Ereignisse
const EVENTS = {
  dunkelflaute: { name: 'Dunkelflaute', kind: 'energie', duration: 150, severity: 1,
    text: 'Eine stabile Hochdrucklage mit Nebel liegt über Mitteleuropa. Kein Wind, kaum Sonne. Wind- und Solarproduktion brechen gleichzeitig ein.',
    mods: { solarF: 0.2, windF: 0.15 },
    warn: { to: ['wind', 'solar'], text: 'Wetterdienst-Vorwarnung: In etwa 60 Sekunden ist eine Dunkelflaute zu erwarten! Informiere das Speicherministerium, damit die Speicher voll sind.' },
    tasks: { speicher: 'ev_speicher_release', krise: 'ev_deficit', netz: 'ev_allocate', finanzen: 'ev_fin_emergency', kanzler: 'ev_coordinate', industrie: 'ev_industry_cut', gebaeude: 'ev_households', wind: 'ev_wind_cutin', solar: 'ev_solar_fog' } },
  leitung: { name: 'Stromleitungsausfall', kind: 'energie', duration: 140, severity: 1,
    text: 'Ein Sturm hat Masten einer Hochspannungsleitung beschädigt. Die Leitung ist unterbrochen, die Netzstabilität sinkt.',
    mods: { lineDamage: true },
    tasks: { netz: 'grid_repair', wind: 'ev_wind_alt', speicher: 'ev_speicher_reserve', krise: 'cr_priority', kanzler: 'ev_coordinate', finanzen: 'ev_fin_emergency' } },
  preise: { name: 'Energiepreise steigen', kind: 'gesellschaft', duration: 140, severity: 1,
    text: 'Die Gaspreise an den internationalen Börsen haben sich verdreifacht. Haushalte und Betriebe sind besorgt.',
    mods: { budgetDrain: 0.012, satDrain: 0.05 },
    tasks: { finanzen: 'ev_price_calc', industrie: 'ev_price_industry', komm: 'com_message', waerme: 'ev_heat_save', gebaeude: 'ev_households', kanzler: 'ev_coordinate' } },
  protest: { name: 'Protest gegen Windpark', kind: 'gesellschaft', duration: 140, severity: 1,
    text: 'Eine Bürgerinitiative protestiert gegen neue Windräder: Lärm, Landschaftsbild, Vogelschutz. Demonstrationen in mehreren Gemeinden.',
    mods: { accDrain: 0.06, protest: 1 },
    tasks: { umwelt: 'env_site', wind: 'wind_site', komm: 'com_myth', kanzler: 'ev_coordinate' }, vote: { title: 'Wie reagiert die Regierung auf den Protest?', options: ['Dialog & Bürgerbeteiligung', 'Projekte stoppen', 'Ignorieren und weiterbauen'] } },
  hitze: { name: 'Hitzewelle & Trockenheit', kind: 'energie', duration: 140, severity: 1,
    text: 'Seit Wochen kein Regen, 38 °C. Flüsse führen wenig Wasser, Klimaanlagen laufen auf Hochtouren.',
    mods: { hydroF: 0.7, demandAdd: 5 },
    tasks: { wasser: 'hyd_drought', krise: 'ev_deficit', speicher: 'ev_speicher_release', gebaeude: 'bld_fresser', solar: 'sol_heat', kanzler: 'ev_coordinate' } },
  kaelte: { name: 'Kältewelle', kind: 'energie', duration: 140, severity: 1,
    text: 'Eine Kältewelle mit −18 °C erfasst Österreich. Der Heizbedarf steigt stark, Wärmepumpen und E-Heizungen brauchen mehr Strom.',
    mods: { demandAdd: 7 },
    tasks: { waerme: 'heat_cop', gebaeude: 'bld_insul', krise: 'cr_ration', speicher: 'ev_speicher_release', netz: 'ev_allocate', kanzler: 'ev_coordinate' } },
  cyber: { name: 'Cyberangriff auf die Netzleitstelle', kind: 'energie', duration: 130, severity: 1,
    text: 'Hacker greifen die Steuerung der Netzleitstelle an. Die Netzstabilität schwankt gefährlich.',
    mods: { stabDrain: 0.35 },
    tasks: { netz: 'grid_connect', forschung: 'res_eval', krise: 'cr_priority', komm: 'com_message', kanzler: 'ev_coordinate' } },
  hochwasser: { name: 'Hochwasser an der Donau', kind: 'energie', duration: 130, severity: 1,
    text: 'Starkregen lässt die Donau anschwellen. Mehrere Laufkraftwerke müssen ihre Turbinen vorübergehend abschalten.',
    mods: { hydroF: 0.75 },
    tasks: { wasser: 'hyd_turbine', krise: 'cr_priority', umwelt: 'env_flood', speicher: 'ev_speicher_release', kanzler: 'ev_coordinate' } },
  industrie: { name: 'Großansiedlung Chipfabrik', kind: 'wirtschaft', duration: 120, severity: 0.8,
    text: 'Ein Halbleiterkonzern will in Kärnten eine Chipfabrik bauen. Tausende Arbeitsplätze – aber +6 EE dauerhafter Strombedarf.',
    mods: {}, permanent: { demand: 6, budget: 2, satisfaction: 3 },
    tasks: { industrie: 'ind_demand', finanzen: 'fin_payback', netz: 'grid_capacity', kanzler: 'ev_coordinate' } }
};

const FINAL_EVENT = { id: 'final', name: 'Systemstress 2040', kind: 'final', duration: 240, severity: 1.6,
  text: 'Österreich steht vor einer extremen Belastung des Stromnetzes: Winterabend, Windstille, Rekordverbrauch. Die Energieproduktion reicht unter den aktuellen Bedingungen nicht aus. Die Regierung muss jetzt gemeinsam handeln!',
  mods: { solarF: 0.05, windF: 0.35, demandAdd: 8 },
  tasks: { solar: 'fin_solar', wind: 'wind_cutout', speicher: 'ev_speicher_release', netz: 'ev_allocate', finanzen: 'ev_fin_emergency', krise: 'cr_ration', industrie: 'ev_industry_cut', gebaeude: 'ev_households', umwelt: 'env_co2calc', komm: 'com_message', kanzler: 'ev_coordinate', wasser: 'hyd_power', waerme: 'heat_cop', verkehr: 'tr_charge', forschung: 'res_h2' } };

const RESCUE_EVENT = { id: 'rescue', name: 'Rettungsprogramm', kind: 'final', duration: 600, severity: 1,
  text: 'Die Regierung hat ihre Mindestziele verfehlt. Nur ein gemeinsames Rettungsprogramm kann die finale Mission noch freischalten. Löst so viele Aufgaben wie möglich!',
  mods: {}, tasks: {} };

const PHASES = [
  { id: 'briefing', name: 'Der Krisenstart', start: 0 },
  { id: 'analyse', name: 'Die Analyse', start: 5 },
  { id: 'runde1', name: 'Erste Regierungsrunde', start: 10 },
  { id: 'krisen', name: 'Die Kabinettskrisen', start: 17 },
  { id: 'runde2', name: 'Zweite Regierungsrunde', start: 25 },
  { id: 'finalkrise', name: 'Die finale Energiekrise', start: 34 },
  { id: 'finale', name: 'Finale & Escape-Code', start: 40 }
];

const DIFFICULTY = {
  leicht: { budget: 20, tranche: 7, growth: 8, sev: 0.75, need: 3 },
  normal: { budget: 16, tranche: 6, growth: 12, sev: 1, need: 4 },
  schwer: { budget: 13, tranche: 5, growth: 15, sev: 1.3, need: 5 }
};

module.exports = { MINISTRIES, PRIORITY_ORDER, FALLBACK, PROJECTS, MISSIONS, SECRET_MISSIONS, EVENTS, FINAL_EVENT, RESCUE_EVENT, PHASES, DIFFICULTY };

};
defs["./tasks"]=function(module,exports,require){
// Aufgabenbibliothek: Jede Funktion erzeugt eine neue, zufällig parametrisierte Aufgabe.
// Die Lösung bleibt auf dem Server (wird vor dem Senden entfernt).

const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const de = (n, d = 1) => Number(n).toLocaleString('de-AT', { maximumFractionDigits: d });
const opts = (labels) => labels.map((l, i) => ({ id: 'o' + i, label: l }));
function choice(o) { // o.options: Array von Labels, o.correct: Index im Original
  const ids = opts(o.options);
  const corr = ids[o.correct].id;
  return Object.assign({}, o, { type: 'choice', options: shuffle(ids), solution: corr });
}
function itemsOf(labels) { return labels.map((l, i) => ({ id: 'i' + i, label: l })); }

const G = {};

/* ===================== ENERGIEQUELLEN / ALLGEMEIN ===================== */
G.g_sort_sources = () => {
  const all = [['Erdgas', 'f'], ['Steinkohle', 'f'], ['Erdöl', 'f'], ['Braunkohle', 'f'], ['Sonnenenergie', 'e'], ['Windenergie', 'e'], ['Wasserkraft', 'e'], ['Biomasse', 'e'], ['Erdwärme (Geothermie)', 'e']];
  const sel = shuffle(all).slice(0, 6);
  if (!sel.some(s => s[1] === 'f')) sel[0] = ['Erdgas', 'f'];
  if (!sel.some(s => s[1] === 'e')) sel[1] = ['Windenergie', 'e'];
  const items = itemsOf(sel.map(s => s[0]));
  const sol = {}; items.forEach((it, i) => sol[it.id] = sel[i][1]);
  return { type: 'sort', cat: 'Energiequellen', title: 'Energiequellen einordnen', prompt: 'Ordne jede Energiequelle richtig zu.', items: shuffle(items), categories: [{ id: 'e', label: 'Erneuerbar' }, { id: 'f', label: 'Fossil' }], solution: sol,
    explain: 'Fossile Energieträger (Kohle, Öl, Gas) entstanden über Millionen Jahre und setzen beim Verbrennen gespeichertes CO₂ frei. Erneuerbare Quellen werden von Sonne, Wind, Wasserkreislauf oder Erdwärme ständig nachgeliefert.' };
};

const CO2 = [['Kohlekraftwerk', 820], ['Gaskraftwerk', 490], ['Biomasse', 230], ['Photovoltaik', 48], ['Wasserkraft', 24], ['Windkraft (an Land)', 11]];
G.g_co2_order = () => {
  const sel = shuffle(CO2).slice(0, 5);
  const items = itemsOf(sel.map(s => s[0]));
  const sorted = items.map((it, i) => ({ id: it.id, v: sel[i][1] })).sort((a, b) => b.v - a.v).map(x => x.id);
  return { type: 'order', cat: 'CO₂', title: 'CO₂-Bilanz vergleichen', prompt: 'Sortiere nach CO₂-Ausstoß pro kWh Strom über den gesamten Lebenszyklus – vom höchsten (oben) zum niedrigsten (unten).', items: shuffle(items), solution: sorted,
    explain: 'Lebenszyklus-Werte (IPCC, gerundet, g CO₂/kWh): Kohle 820 · Gas 490 · Biomasse 230 · Photovoltaik 48 · Wasserkraft 24 · Wind 11. Auch erneuerbare Anlagen verursachen CO₂ – aber nur bei Bau und Herstellung.' };
};

G.g_energy = () => {
  const p = pick([1000, 1500, 2000, 2500, 3000]), h = pick([2, 3, 4, 5]);
  const dev = pick(['Wasserkocher-Station in einer Kantine', 'Heizlüfter', 'Elektroherd', 'Klimagerät']);
  return { type: 'number', cat: 'Grundlagen', title: 'Energie = Leistung × Zeit', prompt: `Ein ${dev} hat eine Leistung von ${de(p, 0)} W und läuft ${h} Stunden. Wie viel elektrische Energie wird verbraucht?`, unit: 'kWh', solution: p * h / 1000, tol: 0.01, attempts: 2,
    explain: `E = P · t = ${de(p / 1000)} kW · ${h} h = ${de(p * h / 1000)} kWh. Leistung (W, kW) beschreibt, wie schnell Energie umgesetzt wird; Energie (kWh) ist Leistung mal Zeit.` };
};

/* ===================== PHOTOVOLTAIK ===================== */
G.sol_site = (ctx, o = {}) => {
  const sites = shuffle([
    { n: 'Seewinkel (Burgenland)', irr: 1350 }, { n: 'Südsteiermark', irr: 1300 }, { n: 'Klagenfurter Becken', irr: 1280 },
    { n: 'Mühlviertel (OÖ)', irr: 1120 }, { n: 'Bregenzerwald', irr: 1100 }, { n: 'Waldviertel', irr: 1150 }]).slice(0, 3);
  sites.forEach(s => { s.area = pick([8, 10, 12, 15]); s.shade = pick([0, 0, 10, 20]); });
  const yieldOf = s => s.irr * s.area * (1 - s.shade / 100);
  let best = 0; sites.forEach((s, i) => { if (yieldOf(s) > yieldOf(sites[best])) best = i; });
  // eindeutiger Sieger
  sites.forEach((s, i) => { if (i !== best && Math.abs(yieldOf(s) - yieldOf(sites[best])) < 600) s.shade = Math.min(30, s.shade + 10); });
  best = 0; sites.forEach((s, i) => { if (yieldOf(s) > yieldOf(sites[best])) best = i; });
  return Object.assign(choice({ cat: 'Photovoltaik', title: o.analysis ? 'Analyse: Bester Solarstandort' : 'Solarstandort vergleichen', prompt: 'Welcher Standort liefert pro Jahr die meiste Solarenergie? Ertrag ∝ Einstrahlung × Fläche × (1 − Verschattung).',
    table: { head: ['Standort', 'Einstrahlung kWh/m²·a', 'Fläche (ha)', 'Verschattung'], rows: sites.map(s => [s.n, de(s.irr, 0), s.area, s.shade + ' %']) },
    options: sites.map(s => s.n), correct: best,
    explain: 'Berechnet: ' + sites.map(s => `${s.n}: ${de(yieldOf(s) / 1000)}`).join(' · ') + ' (relative Werte). Die Einstrahlung allein reicht nicht – auch Fläche und Verschattung zählen.' }), o.analysis ? { unlock: 'pv_pannonia', points: 15 } : {});
};

G.sol_power = () => {
  const A = pick([5000, 10000, 20000, 25000, 40000]), eta = pick([18, 20, 22]);
  const P = A * 1000 * eta / 100 / 1e6;
  return { type: 'number', cat: 'Photovoltaik', title: 'Leistung eines Solarparks', prompt: `Ein Solarpark hat ${de(A, 0)} m² Modulfläche. Bei voller Sonne treffen 1000 W pro m² auf. Die Module haben einen Wirkungsgrad von ${eta} %. Welche elektrische Leistung liefert der Park?`, unit: 'MW', solution: P, tol: Math.max(0.05, P * 0.02), attempts: 2,
    explain: `P = A · G · η = ${de(A, 0)} m² · 1000 W/m² · ${eta / 100} = ${de(P, 2)} MW. Nur rund ein Fünftel der Sonnenenergie wird in Strom umgewandelt.` };
};

G.sol_chain = () => {
  const steps = ['Sonnenlicht trifft auf die Solarzelle', 'Solarzelle erzeugt Gleichstrom (DC)', 'Wechselrichter wandelt in Wechselstrom (AC)', 'Stromzähler misst die Einspeisung', 'Strom fließt ins öffentliche Netz'];
  const items = itemsOf(steps);
  return { type: 'order', cat: 'Photovoltaik', title: 'Energiefluss einer PV-Anlage', prompt: 'Bringe den Weg der Energie in einer Photovoltaik-Anlage in die richtige Reihenfolge (oben = Anfang).', items: shuffle(items), solution: items.map(i => i.id),
    explain: 'Solarzellen liefern Gleichstrom. Unser Stromnetz arbeitet mit Wechselstrom (50 Hz) – deshalb braucht jede netzgekoppelte PV-Anlage einen Wechselrichter.' };
};

G.sol_parts = () => {
  const parts = [['Solarzelle', 'Wandelt Licht in elektrische Energie (Gleichstrom)'], ['Wechselrichter', 'Wandelt Gleichstrom in Wechselstrom'], ['Batteriespeicher', 'Speichert Überschuss für den Abend'], ['Zweirichtungszähler', 'Misst Bezug und Einspeisung']];
  const items = itemsOf(parts.map(p => p[0]));
  const cats = parts.map((p, i) => ({ id: 'c' + i, label: p[1] }));
  const sol = {}; items.forEach((it, i) => sol[it.id] = 'c' + i);
  return { type: 'sort', cat: 'Photovoltaik', title: 'Bauteile einer PV-Anlage', prompt: 'Ordne jedem Bauteil seine Funktion zu.', items: shuffle(items), categories: shuffle(cats), solution: sol,
    explain: 'Solarzelle → Gleichstrom, Wechselrichter → Wechselstrom fürs Netz, Speicher → zeitliche Verschiebung, Zähler → Abrechnung.' };
};

G.sol_yield = () => {
  const kwp = pick([5, 8, 10, 12, 20]), sy = pick([1000, 1100, 1200]);
  return { type: 'number', cat: 'Photovoltaik', title: 'Jahresertrag berechnen', prompt: `Eine Dachanlage hat ${kwp} kWp (Spitzenleistung). In Österreich liefert 1 kWp im Jahr etwa ${de(sy, 0)} kWh. Wie viel Strom erzeugt die Anlage pro Jahr?`, unit: 'kWh', solution: kwp * sy, tol: 1, attempts: 2,
    explain: `${kwp} kWp · ${de(sy, 0)} kWh/kWp = ${de(kwp * sy, 0)} kWh. Ein durchschnittlicher Haushalt braucht etwa 3500–4000 kWh pro Jahr.` };
};

G.sol_angle = () => choice({ cat: 'Photovoltaik', title: 'Ausrichtung von Solarmodulen', prompt: 'Welche Ausrichtung liefert in Österreich über das Jahr den höchsten Ertrag?',
  options: ['Süden, ca. 30–35° geneigt', 'Norden, ca. 30° geneigt', 'Waagrecht liegend (0°)', 'Senkrecht nach Osten (90°)'], correct: 0,
  explain: 'Auf der Nordhalbkugel steht die Sonne mittags im Süden. Eine Neigung von etwa 30–35° fängt im Jahresmittel am meisten Strahlung ein. Ost-West-Anlagen liefern weniger, aber gleichmäßiger über den Tag.' });

G.sol_heat = () => choice({ cat: 'Photovoltaik', title: 'PV bei Hitze', prompt: 'Während der Hitzewelle haben die Module 65 °C. Was passiert mit dem Wirkungsgrad von Silizium-Solarzellen?',
  options: ['Er sinkt – heiße Zellen liefern weniger Spannung', 'Er steigt – mehr Wärme bedeutet mehr Strom', 'Er bleibt gleich', 'Die Module schalten sich ab'], correct: 0,
  explain: 'Pro Grad über 25 °C verlieren Siliziumzellen etwa 0,3–0,4 % Leistung. Hinterlüftung oder Floating-PV kühlen die Module.' });

G.ev_solar_fog = () => choice({ cat: 'Krise', title: 'Dunkelflaute: Solarbeitrag', prompt: 'Nebel und tiefe Wolken: Die Einstrahlung liegt bei nur 50 W/m² statt 1000 W/m². Wie viel Prozent der Spitzenleistung liefern die PV-Anlagen ungefähr?',
  options: ['ca. 5 %', 'ca. 50 %', 'ca. 25 %', '0 % – PV funktioniert ohne Sonne gar nicht'], correct: 0,
  explain: 'Die Leistung ist ungefähr proportional zur Einstrahlung: 50/1000 = 5 %. PV liefert auch bei Bewölkung etwas Strom – aber viel zu wenig. Deshalb braucht es Speicher und Wasserkraft.', mitigate: 1 });

G.fin_solar = () => {
  const kwp = pick([200, 300, 400, 500]);
  const pct = pick([10, 15, 20]);
  return { type: 'number', cat: 'Finale Krise', title: 'Zusätzliche Solarproduktion', prompt: `Am späten Nachmittag liefern ${kwp} MW installierte PV-Leistung nur noch ${pct} % ihrer Spitzenleistung. Wie viel Leistung kommt noch aus der Sonne?`, unit: 'MW', solution: kwp * pct / 100, tol: 0.5, attempts: 2, mitigate: 1,
    explain: `${kwp} MW · ${pct} % = ${de(kwp * pct / 100)} MW. Im Winter am Abend ist PV fast bedeutungslos – Speicher und Wasserkraft müssen übernehmen.` };
};

/* ===================== WINDENERGIE ===================== */
G.wind_cube = () => {
  const cases = [[4, 8, 1, 8], [5, 10, 2, 16], [6, 12, 1.5, 12], [4, 6, 8, 27], [6, 9, 4, 13.5], [3, 6, 0.5, 4]];
  const [v1, v2, p1, p2] = pick(cases);
  return { type: 'number', cat: 'Windenergie', title: 'Windleistung und Windgeschwindigkeit', prompt: `Die Leistung des Windes wächst mit der dritten Potenz der Windgeschwindigkeit (P ∝ v³). Ein Windrad liefert bei ${v1} m/s eine Leistung von ${de(p1)} MW. Welche Leistung ist bei ${v2} m/s zu erwarten (gleiche Anlage, unter Nennleistung)?`, unit: 'MW', solution: p2, tol: 0.1, attempts: 2,
    explain: `P₂ = P₁ · (v₂/v₁)³ = ${de(p1)} · (${v2}/${v1})³ = ${de(p2)} MW. Doppelte Windgeschwindigkeit → achtfache Leistung! Deshalb sind windstarke Standorte so wertvoll.` };
};

G.wind_site = (ctx, o = {}) => {
  const base = shuffle([
    { n: 'Parndorfer Platte', v: 6.8, prot: false }, { n: 'Weinviertel Nord', v: 6.2, prot: false }, { n: 'Hohe Tauern (Nationalpark)', v: 7.4, prot: true },
    { n: 'Mühlviertler Hochland', v: 5.4, prot: false }, { n: 'Inntal bei Kufstein', v: 3.9, prot: false }]).slice(0, 3);
  if (!base.some(b => !b.prot && b.v > 6)) base[0] = { n: 'Parndorfer Platte', v: 6.8, prot: false };
  let best = -1; base.forEach((b, i) => { if (!b.prot && (best < 0 || b.v > base[best].v)) best = i; });
  return Object.assign(choice({ cat: 'Windenergie', title: o.analysis ? 'Analyse: Beste Windregion' : 'Windstandort wählen', prompt: 'Welcher Standort ist für einen neuen Windpark am besten geeignet? Beachte: Leistung ∝ v³ – und Schutzgebiete sind tabu.',
    table: { head: ['Standort', 'Mittlere Windgeschw.', 'v³ (relativ)', 'Schutzgebiet'], rows: base.map(b => [b.n, de(b.v) + ' m/s', de(Math.pow(b.v, 3), 0), b.prot ? 'ja' : 'nein']) },
    options: base.map(b => b.n), correct: best,
    explain: 'Der windstärkste Standort ohne Schutzstatus gewinnt. Schon kleine Unterschiede in der Windgeschwindigkeit bedeuten wegen v³ große Unterschiede im Ertrag.' }), o.analysis ? { unlock: 'w_parndorf2', points: 15 } : { mitigate: 1 });
};

G.wind_cutout = () => {
  const sites = shuffle([['Parndorf', pick([2, 8, 11])], ['Weinviertel', pick([1.5, 6, 14])], ['Gleinalm', pick([27, 9, 2.5])], ['Waldviertel', pick([4, 30, 12])], ['Koralpe', pick([2, 26, 7])]]).slice(0, 4);
  const items = itemsOf(sites.map(s => `${s[0]}: ${de(s[1])} m/s`));
  const sol = items.filter((it, i) => sites[i][1] >= 3 && sites[i][1] <= 25).map(i => i.id);
  return { type: 'multi', cat: 'Windenergie', title: 'Welche Windräder laufen?', prompt: 'Windräder starten ab ca. 3 m/s (Anlaufgeschwindigkeit) und schalten bei über 25 m/s zum Schutz ab. Wähle alle Standorte, die gerade Strom liefern.', items, solution: sol, mitigate: 1,
    explain: 'Unter 3 m/s reicht die Kraft nicht, über 25 m/s werden die Rotorblätter aus dem Wind gedreht (Sturmabschaltung).' };
};
G.ev_wind_cutin = G.wind_cutout;

G.wind_energy = () => {
  const mw = pick([4, 5, 6]), cf = pick([25, 30]);
  const e = mw * cf / 100 * 8760;
  return { type: 'number', cat: 'Windenergie', title: 'Jahresertrag eines Windrads', prompt: `Ein Windrad hat ${mw} MW Nennleistung. Weil der Wind nicht immer weht, erreicht es im Jahresmittel ${cf} % davon (Kapazitätsfaktor). Ein Jahr hat 8760 Stunden. Wie viel Energie liefert es pro Jahr?`, unit: 'MWh', solution: e, tol: Math.max(5, e * 0.01), attempts: 2,
    explain: `E = ${mw} MW · ${cf / 100} · 8760 h = ${de(e, 0)} MWh. Das reicht für etwa ${de(e * 1000 / 3500, 0)} Haushalte (3500 kWh/Jahr).` };
};

G.wind_betz = () => choice({ cat: 'Windenergie', title: 'Physikalische Grenze', prompt: 'Wie viel Prozent der Bewegungsenergie des Windes kann ein Windrad physikalisch höchstens nutzen (Betz-Gesetz)?',
  options: ['ca. 59 %', '100 %', 'ca. 90 %', 'ca. 10 %'], correct: 0,
  explain: 'Würde das Windrad den Wind komplett abbremsen, könnte keine Luft mehr nachströmen. Das Maximum liegt bei 16/27 ≈ 59 %. Moderne Anlagen erreichen etwa 45–50 %.' });

G.ev_wind_alt = () => choice({ cat: 'Krise', title: 'Alternative Produktion', prompt: 'Die Leitung ist unterbrochen. Windstrom aus dem Osten kommt nicht in den Westen. Welche Maßnahme hilft am schnellsten?',
  options: ['Westliche Wasser- und Speicherkraftwerke hochfahren, östliche Windräder drosseln', 'Mehr Windräder im Osten bauen', 'Alle Windräder abschalten', 'Nichts tun – das Netz regelt das selbst'], correct: 0,
  explain: 'Strom muss dort erzeugt werden, wo er gebraucht wird, wenn der Transportweg fehlt. Speicherkraftwerke können in Minuten hochfahren („Redispatch“).', mitigate: 1 });

/* ===================== WASSERKRAFT ===================== */
G.hyd_power = () => {
  const Q = pick([20, 40, 50, 80, 100]), h = pick([10, 15, 20, 50, 120]), eta = 0.9;
  const P = 1000 * 9.81 * Q * h * eta / 1e6;
  return { type: 'number', cat: 'Wasserkraft', title: 'Leistung eines Wasserkraftwerks', prompt: `Durch die Turbinen fließen ${Q} m³ Wasser pro Sekunde, die Fallhöhe beträgt ${h} m, der Wirkungsgrad 90 %. Berechne die elektrische Leistung: P = ρ · g · Q · h · η (ρ = 1000 kg/m³, g = 9,81 m/s²).`, unit: 'MW', solution: P, tol: Math.max(0.2, P * 0.03), attempts: 2, mitigate: 1,
    explain: `P = 1000 · 9,81 · ${Q} · ${h} · 0,9 W = ${de(P, 2)} MW. Mehr Wasser oder mehr Fallhöhe → mehr Leistung.` };
};

G.hyd_turbine = () => {
  const t = [['Pelton-Turbine', 'Große Fallhöhe, wenig Wasser (Hochgebirge)'], ['Francis-Turbine', 'Mittlere Fallhöhe, mittlere Wassermenge'], ['Kaplan-Turbine', 'Kleine Fallhöhe, sehr viel Wasser (Donau)']];
  const items = itemsOf(t.map(x => x[0]));
  const cats = t.map((x, i) => ({ id: 'c' + i, label: x[1] }));
  const sol = {}; items.forEach((it, i) => sol[it.id] = 'c' + i);
  return { type: 'sort', cat: 'Wasserkraft', title: 'Turbinen vergleichen', prompt: 'Ordne jede Turbine dem passenden Einsatzbereich zu.', items: shuffle(items), categories: shuffle(cats), solution: sol, mitigate: 1,
    explain: 'Pelton: Wasserstrahl auf Becher, ideal ab einigen hundert Metern Fallhöhe. Kaplan: verstellbarer Propeller für Flüsse wie Donau oder Inn. Francis liegt dazwischen.' };
};

G.hyd_compare = (ctx, o = {}) => {
  const rivers = shuffle([{ n: 'Donau bei Ybbs', Q: 1900, h: 11 }, { n: 'Speicher Kaprun', Q: 80, h: 360 }, { n: 'Mur bei Graz', Q: 130, h: 9 }, { n: 'Enns bei Steyr', Q: 200, h: 14 }]).slice(0, 3);
  let best = 0; rivers.forEach((r, i) => { if (r.Q * r.h > rivers[best].Q * rivers[best].h) best = i; });
  return Object.assign(choice({ cat: 'Wasserkraft', title: o.analysis ? 'Analyse: Wasserkraftpotenzial' : 'Wassermengen analysieren', prompt: 'Welcher Standort hat die größte mögliche Leistung? (P ∝ Wassermenge Q × Fallhöhe h)',
    table: { head: ['Standort', 'Q (m³/s)', 'h (m)', 'Q · h'], rows: rivers.map(r => [r.n, de(r.Q, 0), r.h, '?']) },
    options: rivers.map(r => r.n), correct: best,
    explain: 'Q · h: ' + rivers.map(r => `${r.n} = ${de(r.Q * r.h, 0)}`).join(' · ') + '. Viel Wasser kann wenig Fallhöhe ausgleichen – und umgekehrt.' }), o.analysis ? { unlock: 'h_turbinen', points: 15 } : {});
};

G.hyd_eco = () => choice({ cat: 'Wasserkraft', title: 'Nachhaltige Wasserkraft', prompt: 'Welche Maßnahme macht ein Flusskraftwerk für Fische durchgängig?',
  options: ['Fischaufstiegshilfe (Fischtreppe) und Mindestrestwasser', 'Höhere Staumauer', 'Mehr Turbinen', 'Fluss begradigen'], correct: 0,
  explain: 'Fische wie Huchen und Äsche wandern flussaufwärts zum Laichen. Fischtreppen und ausreichend Restwasser erhalten den Lebensraum.' });

G.hyd_drought = () => {
  const P = pick([18, 20, 24]), pct = pick([20, 30, 40]);
  return { type: 'number', cat: 'Krise', title: 'Trockenheit: Wasserkraft sinkt', prompt: `Die Donaukraftwerke liefern normal ${P} EE. Durch die Trockenheit sinkt die Wassermenge um ${pct} %. Weil P ∝ Q, sinkt die Leistung gleich stark. Wie viel liefern sie jetzt?`, unit: 'EE', solution: P * (1 - pct / 100), tol: 0.1, attempts: 2, mitigate: 1,
    explain: `${P} · (1 − ${pct / 100}) = ${de(P * (1 - pct / 100))} EE. Laufkraftwerke hängen direkt von der Wasserführung ab – Speicherseen helfen, Trockenzeiten zu überbrücken.` };
};

/* ===================== SPEICHER ===================== */
G.sto_compare = (ctx, o = {}) => {
  const q = pick([
    ['Welcher Speicher eignet sich für eine Netzschwankung, die in Millisekunden ausgeglichen werden muss?', 0],
    ['Welcher Speicher kann am günstigsten große Energiemengen für viele Stunden bereitstellen?', 1],
    ['Welcher Speicher hat den höchsten Wirkungsgrad (Strom rein → Strom raus)?', 0]]);
  return Object.assign(choice({ cat: 'Speicherung', title: o.analysis ? 'Analyse: Speichertechnologien' : 'Speicher vergleichen', prompt: q[0],
    table: { head: ['', 'Lithium-Batterie', 'Pumpspeicher', 'Wasserstoff'], rows: [['Wirkungsgrad', '90 %', '78 %', '35 %'], ['Reaktionszeit', 'Millisekunden', 'Minuten', 'Minuten'], ['Kosten je kWh Speicher', 'hoch', 'niedrig', 'sehr niedrig'], ['Typische Dauer', '1–4 h', '6–12 h', 'Wochen']] },
    options: ['Lithium-Batterie', 'Pumpspeicher', 'Wasserstoff'], correct: q[1],
    explain: 'Batterien: schnell und effizient, aber teuer für große Mengen. Pumpspeicher: bewährt und günstig für Stunden. Wasserstoff: saisonal, aber hohe Verluste.' }), o.analysis ? { unlock: 's_burgenland', points: 15 } : {});
};

G.sto_hours = () => {
  const L = pick([20, 40, 50, 80]), h = pick([2, 3, 4, 5, 6]);
  return { type: 'number', cat: 'Speicherung', title: 'Wie lange reicht der Speicher?', prompt: `Ein Speicher hat ${de(L * h, 0)} MWh nutzbare Kapazität. Eine Region braucht ${L} MW Leistung. Wie viele Stunden kann der Speicher die Region allein versorgen?`, unit: 'h', solution: h, tol: 0.05, attempts: 2, mitigate: 1,
    explain: `t = E / P = ${de(L * h, 0)} MWh / ${L} MW = ${h} h.` };
};

G.sto_roundtrip = () => {
  const e = pick([100, 200, 400, 500]), eta = pick([[80, 'Pumpspeicher'], [90, 'Lithium-Batterie'], [35, 'Wasserstoff-Speicher']]);
  return { type: 'number', cat: 'Speicherung', title: 'Speicherverluste', prompt: `In einen ${eta[1]} werden ${e} MWh Strom geladen. Der Gesamtwirkungsgrad beträgt ${eta[0]} %. Wie viel Strom bekommt man zurück?`, unit: 'MWh', solution: e * eta[0] / 100, tol: 0.5, attempts: 2,
    explain: `${e} · ${eta[0] / 100} = ${de(e * eta[0] / 100)} MWh. Jeder Speicher hat Verluste (Wärme, Reibung, Umwandlung).` };
};

G.sto_homes = () => {
  const cap = pick([20, 40, 60]), use = pick([10, 12, 8]);
  const homes = Math.floor(cap * 1000 / use);
  return { type: 'number', cat: 'Speicherung', title: 'Haushalte versorgen', prompt: `Ein Quartierspeicher hat ${cap} MWh. Ein Haushalt braucht an einem Wintertag ${use} kWh. Wie viele Haushalte kann der Speicher einen Tag lang versorgen? (abrunden)`, unit: 'Haushalte', solution: homes, tol: 1, attempts: 2,
    explain: `${cap} MWh = ${de(cap * 1000, 0)} kWh; ${de(cap * 1000, 0)} / ${use} ≈ ${de(homes, 0)} Haushalte.` };
};

G.sto_mode = (ctx) => {
  const s = ctx.sim; const bal = Math.round((s.supply - s.demand) * 10) / 10;
  const fill = Math.round(s.charge / Math.max(1, s.storageCap) * 100);
  let correct;
  if (bal > 1.5 && fill < 95) correct = 0; else if (bal < -0.5 && fill > 5) correct = 2; else correct = 1;
  return choice({ cat: 'Speicherung', title: 'Speicherbetrieb jetzt', prompt: `Aktuelle Lage: Erzeugung ${de(s.supply)} EE, Bedarf ${de(s.demand)} EE, Speicherfüllung ${fill} %. Was ist JETZT der sinnvollste Speichermodus?`,
    options: ['Laden', 'Reserve halten', 'Einspeisen'], correct,
    explain: 'Überschuss → laden, Mangel → einspeisen, ausgeglichen → Reserve für Krisen halten. Tipp: Stelle den Modus in deinem Speicher-Pult ein!' });
};

G.ev_speicher_release = (ctx) => {
  const def = pick([6, 8, 10, 12]), mins = pick([2, 3]), charge = def * mins + pick([4, 6, 10]);
  return choice({ cat: 'Krise', title: 'Speicherfreigabe', prompt: `Prognose: Es fehlen ${def} EE Leistung für ${mins} Zeiteinheiten. Im Speicher sind ${charge} EE·Zeiteinheiten. Welche Entscheidung ist richtig?`,
    options: [`Einspeisen mit ${def} EE – der Speicher reicht für die ganze Zeit`, `Einspeisen mit ${def * 2} EE, damit es schneller vorbei ist`, 'Reserve halten – der Speicher ist für später', 'Speicher jetzt laden'], correct: 0,
    explain: `${def} EE · ${mins} = ${def * mins} ≤ ${charge}: Der Speicher deckt den Mangel. Mehr einzuspeisen als fehlt, verschwendet Energie. Stelle im Speicher-Pult auf „Einspeisen“!`, mitigate: 1.5 });
};

G.ev_speicher_reserve = () => choice({ cat: 'Krise', title: 'Energie reservieren', prompt: 'Die Leitung ist ausgefallen, die Reparatur dauert. Wofür sollte die Speicherenergie zuerst reserviert werden?',
  options: ['Für die vom Netz abgeschnittene Region und kritische Infrastruktur', 'Für den Export ins Ausland', 'Für die Industrie im Westen', 'Gar nicht – Speicher sind für Sommer'], correct: 0,
  explain: 'Speicher überbrücken genau solche Ausfälle. Kritische Infrastruktur (Spitäler, Wasser, Kommunikation) hat Vorrang.', mitigate: 1 });

/* ===================== NETZ ===================== */
G.grid_bottleneck = (ctx, o = {}) => {
  const lines = ctx.sim.lines;
  const over = lines.filter(l => l.load > l.cap).map(l => l.id);
  let sel = lines.slice();
  if (over.length === 0) { // künstliches Szenario
    sel = shuffle(lines).slice(0, 7).map(l => Object.assign({}, l, { load: Math.round(l.cap * (Math.random() < 0.4 ? 1.15 : 0.75) * 10) / 10 }));
  }
  const items = sel.map(l => ({ id: l.id, label: `${l.name}: Last ${de(l.load)} / Kapazität ${de(l.cap)} EE`, line: l.id }));
  const sol = sel.filter(l => l.load > l.cap).map(l => l.id);
  return Object.assign({ type: 'multi', cat: 'Stromnetz', title: o.analysis ? 'Analyse: Netzengpässe finden' : 'Netzengpässe erkennen', prompt: 'Markiere ALLE Leitungen, die überlastet sind (Last größer als Kapazität). Diese Engpässe gefährden die Netzstabilität.', items, map: true, solution: sol,
    explain: 'Überlastete Leitungen: ' + (sol.length ? sel.filter(l => l.load > l.cap).map(l => l.name).join(', ') : 'keine') + '. Engpässe löst man mit Netzausbau, Speichern nahe der Erzeugung oder Lastverschiebung.' }, o.analysis ? { points: 15 } : {});
};

function mst(nodes, edges) {
  const parent = {}; nodes.forEach(n => parent[n.id] = n.id);
  const f = x => parent[x] === x ? x : (parent[x] = f(parent[x]));
  let cost = 0;
  edges.slice().sort((a, b) => a.cost - b.cost).forEach(e => { const a = f(e.a), b = f(e.b); if (a !== b) { parent[a] = b; cost += e.cost; } });
  return cost;
}
function makeGraph(n) {
  const pos = [[60, 60], [200, 40], [340, 70], [80, 190], [220, 170], [350, 200], [150, 110], [290, 130]].slice(0, n);
  const names = shuffle(['Umspannwerk Nord', 'UW Süd', 'UW Ost', 'UW West', 'UW Mitte', 'UW Tal', 'UW Berg', 'UW See']);
  const nodes = pos.map((p, i) => ({ id: 'n' + i, label: names[i].replace('Umspannwerk ', 'UW '), x: p[0] + rint(-10, 10), y: p[1] + rint(-10, 10) }));
  const edges = []; const has = {};
  const add = (a, b) => { const k = Math.min(a, b) + '-' + Math.max(a, b); if (has[k] || a === b) return; has[k] = 1; edges.push({ id: 'e' + edges.length, a: 'n' + a, b: 'n' + b, cost: rint(1, 6) }); };
  for (let i = 1; i < n; i++) add(i, rint(0, i - 1));
  for (let k = 0; k < n; k++) { const a = rint(0, n - 1), b = rint(0, n - 1); const d = Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]); if (d < 200) add(a, b); }
  return { nodes, edges };
}
G.grid_connect = () => {
  const g = makeGraph(pick([6, 7]));
  const budget = mst(g.nodes, g.edges);
  return { type: 'graph', cat: 'Stromnetz', title: 'Netz verbinden', prompt: `Verbinde ALLE Umspannwerke miteinander, sodass Strom überall hinfließen kann. Klicke Leitungen an, um sie zu bauen. Die Gesamtkosten dürfen höchstens ${budget} betragen.`, graph: g, budget, solution: { budget }, mitigate: 1.5, points: 15,
    explain: `Gesucht war ein „minimaler Spannbaum“: alle Knoten verbunden, keine unnötige Leitung. Minimale Kosten: ${budget}. Ein echtes Netz baut man trotzdem vermascht – damit ein Ausfall nicht alles lahmlegt.` };
};
G.grid_repair = (ctx) => {
  const g = makeGraph(6);
  // eine Leitung ist zerstört
  const broken = g.edges[rint(0, g.edges.length - 1)];
  broken.broken = true;
  const usable = g.edges.filter(e => !e.broken);
  // sicherstellen, dass ohne kaputte Leitung lösbar
  const parent = {}; g.nodes.forEach(n => parent[n.id] = n.id); const f = x => parent[x] === x ? x : (parent[x] = f(parent[x]));
  usable.forEach(e => { parent[f(e.a)] = f(e.b); });
  const roots = new Set(g.nodes.map(n => f(n.id)));
  if (roots.size > 1) { // Ersatzleitung hinzufügen
    const r = [...roots]; const A = g.nodes.filter(n => f(n.id) === r[0]), B = g.nodes.filter(n => f(n.id) === r[1]);
    const taken = new Set(g.edges.map(e => [e.a, e.b].sort().join('-')));
    let pair = null; A.forEach(a => B.forEach(b => { if (!pair && !taken.has([a.id, b.id].sort().join('-'))) pair = [a, b]; }));
    if (!pair) { broken.broken = false; const other = g.edges.find(e => e !== broken); if (other) other.broken = true; return G.grid_repair(ctx); }
    g.edges.push({ id: 'e' + g.edges.length, a: pair[0].id, b: pair[1].id, cost: rint(3, 7), label: 'Ersatz' });
  }
  const budget = mst(g.nodes, g.edges.filter(e => !e.broken));
  const lineName = ctx.event && ctx.event.lineName ? ctx.event.lineName : 'Hochspannungsleitung';
  return { type: 'graph', cat: 'Stromnetz', title: 'NOTFALL: Leitung reparieren', prompt: `Die ${lineName} ist ausgefallen (rot gestrichelt). Schalte das Netz so um, dass alle Umspannwerke wieder verbunden sind – ohne die kaputte Leitung. Maximale Kosten: ${budget}.`, graph: g, budget, solution: { budget }, mitigate: 3, points: 20, effect: 'repair',
    explain: 'Durch Umschalten auf Ersatzwege (n-1-Sicherheit) bleibt das Netz trotz Ausfall stabil. Die Leitung ist jetzt wieder überbrückt.' };
};

G.grid_capacity = (ctx) => {
  const cap = pick([14, 16, 18, 20]), load = cap - pick([2, 3, 4, 6, 7]), add = pick([3, 5, 6, 8]);
  const ok = load + add <= cap;
  return choice({ cat: 'Stromnetz', title: 'Netzanschluss prüfen', prompt: `Eine Leitung hat ${cap} EE Kapazität und ist mit ${load} EE belastet. Ein neues Kraftwerk würde zusätzlich ${add} EE einspeisen. Kann es ohne Netzausbau angeschlossen werden?`,
    options: ['Ja, das passt', 'Nein, erst Netzausbau nötig'], correct: ok ? 0 : 1,
    explain: `${load} + ${add} = ${load + add} ${ok ? '≤' : '>'} ${cap}. ${ok ? 'Der Anschluss ist möglich.' : 'Die Leitung wäre überlastet – sie würde sich erhitzen und abschalten.'}`, mitigate: 1 });
};

G.grid_kirchhoff = () => {
  const a = rint(4, 12), b = rint(3, 10), c = rint(2, Math.min(a + b - 2, 9));
  return { type: 'number', cat: 'Stromnetz', title: 'Knotenregel', prompt: `In ein Umspannwerk fließen ${a} EE aus einem Windpark und ${b} EE aus einem Wasserkraftwerk. Eine Stadt entnimmt ${c} EE. Wie viel muss über die abgehende Leitung weiterfließen?`, unit: 'EE', solution: a + b - c, tol: 0.01, attempts: 2,
    explain: `Was hineinfließt, muss hinausfließen (Kirchhoff'sche Knotenregel): ${a} + ${b} − ${c} = ${a + b - c} EE.` };
};

G.grid_loss = () => choice({ cat: 'Stromnetz', title: 'Warum Hochspannung?', prompt: 'Warum wird Strom über weite Strecken mit 380 000 Volt übertragen?',
  options: ['Bei gleicher Leistung ist die Stromstärke kleiner – die Verluste (∝ I²) sinken stark', 'Hohe Spannung erzeugt zusätzliche Energie', 'Damit der Strom schneller fließt', 'Weil Haushalte 380 kV brauchen'], correct: 0,
  explain: 'P = U · I. Verdoppelt man U, halbiert sich I bei gleicher Leistung. Die Leitungsverluste P = I² · R sinken dabei auf ein Viertel.' });

G.ev_allocate = (ctx) => {
  const total = pick([80, 90, 100]);
  const slots = [
    { id: 'k', label: 'Kritische Infrastruktur (Spital, Wasser, Telekom)', min: 15, max: 40 },
    { id: 'h', label: 'Haushalte', min: 30, max: 60 },
    { id: 'i', label: 'Industrie', min: 15, max: 50 },
    { id: 'v', label: 'Verkehr (Bahn)', min: 8, max: 30 }];
  return { type: 'allocate', cat: 'Krise', title: 'Energie verteilen', prompt: `Es stehen nur ${total} EE zur Verfügung. Verteile die Energie so, dass jeder Bereich mindestens seinen Mindestbedarf bekommt und keine Energie ungenutzt bleibt.`, slots, total, solution: { total }, mitigate: 2, points: 15,
    explain: 'Zuerst Mindestbedarf sichern (kritische Infrastruktur zuerst!), den Rest sinnvoll verteilen. Genau das macht die Netzleitstelle bei einer Unterversorgung.' };
};

/* ===================== FINANZEN ===================== */
G.fin_budget = (ctx, o = {}) => {
  const b = Math.round(ctx.sim.budget * 2) / 2;
  const pool = shuffle(ctx.projects.filter(p => p.cost > 0)).slice(0, 3);
  const sum = pool.reduce((a, p) => a + p.cost, 0);
  return Object.assign({ type: 'number', cat: 'Budget', title: o.analysis ? 'Analyse: Budget planen' : 'Budget berechnen', prompt: `Aktuelles Staatsbudget: ${de(b)} Mrd €. Folgende Projekte sind geplant: ${pool.map(p => `${p.name} (${de(p.cost)} Mrd €)`).join(', ')}. Wie viel Budget bleibt übrig, wenn alle umgesetzt werden? (negativ = Schulden)`, unit: 'Mrd €', solution: b - sum, tol: 0.05, attempts: 2,
    explain: `${de(b)} − ${de(sum)} = ${de(b - sum)} Mrd €. ${b - sum < 0 ? 'Das wären Schulden – priorisieren!' : 'Finanzierbar.'}` }, o.analysis ? { points: 15 } : {});
};

G.fin_efficiency = (ctx) => {
  const pool = shuffle(ctx.projects.filter(p => p.cost > 0 && (p.effects.solar || p.effects.wind || p.effects.hydro))).slice(0, 3);
  if (pool.length < 3) return G.fin_payback();
  const ee = p => (p.effects.solar || 0) + (p.effects.wind || 0) + (p.effects.hydro || 0);
  let best = 0; pool.forEach((p, i) => { if (ee(p) / p.cost > ee(pool[best]) / pool[best].cost) best = i; });
  const tie = pool.some((p, i) => i !== best && Math.abs(ee(p) / p.cost - ee(pool[best]) / pool[best].cost) < 0.01);
  if (tie) return G.fin_payback();
  return choice({ cat: 'Budget', title: 'Kosteneffizienz', prompt: 'Welches Projekt liefert die meiste Energie pro investierter Milliarde?',
    table: { head: ['Projekt', 'Kosten', 'Leistung'], rows: pool.map(p => [p.name, de(p.cost) + ' Mrd €', '+' + ee(p) + ' EE']) },
    options: pool.map(p => p.name), correct: best,
    explain: 'EE pro Mrd €: ' + pool.map(p => `${p.name}: ${de(ee(p) / p.cost, 2)}`).join(' · ') + '. Aber Achtung: Netzanschluss und Umwelt zählen auch!' });
};

G.fin_knapsack = () => {
  for (let tries = 0; tries < 20; tries++) {
    const cand = shuffle([['Windpark A', 3, 12], ['Solarpark B', 2, 8], ['Wärmepumpen C', 2, 6], ['Batteriespeicher D', 2, 5], ['Netzausbau E', 3, 9], ['Dämmprogramm F', 1, 4], ['Repowering G', 1.5, 5]]).slice(0, 5);
    const budget = pick([5, 6, 7]);
    let best = 0, bestCount = 0;
    for (let m = 1; m < 32; m++) { let c = 0, v = 0; for (let i = 0; i < 5; i++) if (m & (1 << i)) { c += cand[i][1]; v += cand[i][2]; } if (c <= budget) { if (v > best) { best = v; bestCount = 1; } else if (v === best) bestCount++; } }
    if (bestCount !== 1) continue;
    const items = cand.map((c, i) => ({ id: 'i' + i, label: `${c[0]} – ${de(c[1])} Mrd € – Nutzen ${c[2]}`, cost: c[1], value: c[2] }));
    return { type: 'multi', cat: 'Budget', title: 'Investitionen priorisieren', prompt: `Du hast ${budget} Mrd €. Wähle die Projekte so, dass der Gesamtnutzen maximal ist, ohne das Budget zu überschreiten.`, items: items.map(i => ({ id: i.id, label: i.label })), solution: { kind: 'knapsack', items: items.map(i => ({ id: i.id, cost: i.cost, value: i.value })), budget, best }, points: 15,
      explain: `Der maximale Nutzen bei ${budget} Mrd € ist ${best}. Bei knappen Budgets zählt der Nutzen pro Euro – und manchmal passt ein kleineres Projekt besser in die Lücke.` };
  }
  return G.fin_payback();
};

G.fin_payback = () => {
  const inv = pick([10, 12, 20, 30]), sav = pick([2, 2.5, 4, 5]);
  return { type: 'number', cat: 'Budget', title: 'Amortisation', prompt: `Eine Effizienzmaßnahme kostet ${inv} Mio € und spart jährlich ${de(sav)} Mio € Energiekosten. Nach wie vielen Jahren hat sie sich bezahlt gemacht?`, unit: 'Jahre', solution: inv / sav, tol: 0.05, attempts: 2, mitigate: 1,
    explain: `${inv} / ${de(sav)} = ${de(inv / sav)} Jahre. Danach spart die Maßnahme jedes Jahr Geld – und CO₂.` };
};

G.ev_fin_emergency = (ctx) => {
  const b = Math.round(ctx.sim.budget * 2) / 2;
  const m = [['Gasreserve-Kraftwerk hochfahren', 1, 'schnell, aber CO₂'], ['Strom aus dem Ausland zukaufen', 2, 'teuer bei Knappheit'], ['Lastmanagement mit Industrie (Entschädigung)', 0.5, 'günstig, sofort wirksam'], ['Neues Kraftwerk bauen', 5, 'dauert Jahre']];
  return choice({ cat: 'Krise', title: 'Notfallmaßnahme finanzieren', prompt: `Budget: ${de(b)} Mrd €. Die Krise muss in den nächsten Minuten entschärft werden. Welche Maßnahme ist sofort wirksam UND am günstigsten?`,
    table: { head: ['Maßnahme', 'Kosten', 'Hinweis'], rows: m.map(x => [x[0], de(x[1]) + ' Mrd €', x[2]]) },
    options: m.map(x => x[0]), correct: 2,
    explain: 'Lastmanagement (Verbrauch kurz senken gegen Entschädigung) wirkt sofort und kostet wenig. Ein neues Kraftwerk hilft in einer akuten Krise nicht.', mitigate: 1.5, effect: 'demandRelief' });
};

G.ev_price_calc = () => {
  const old = pick([8, 10, 12]), f = pick([2, 3]), use = pick([10, 12, 15]);
  return { type: 'number', cat: 'Krise', title: 'Preisschock berechnen', prompt: `Ein Gaskraftwerk kauft pro Monat ${use} TWh Gas. Der Preis steigt von ${old} €/MWh auf das ${f}-Fache. Um wie viele Mio € steigen die Kosten pro Monat? (1 TWh = 1 000 000 MWh)`, unit: 'Mio €', solution: use * old * (f - 1), tol: 0.5, attempts: 2, mitigate: 1.5,
    explain: `Mehrkosten = ${use} · 10⁶ MWh · (${old * f} − ${old}) €/MWh = ${de(use * old * (f - 1), 0)} Mio €. Erneuerbare haben keine Brennstoffkosten – das schützt vor Preisschocks.` };
};

/* ===================== UMWELT ===================== */
G.env_co2calc = () => {
  const mwh = pick([1000, 2000, 5000, 10000]);
  const sav = mwh * (490 - 11) / 1e6 * 1000; // t
  return { type: 'number', cat: 'CO₂', title: 'CO₂-Einsparung berechnen', prompt: `${de(mwh, 0)} MWh Strom aus einem Gaskraftwerk (490 g CO₂/kWh) werden durch Windstrom (11 g CO₂/kWh) ersetzt. Wie viele Tonnen CO₂ werden eingespart? (1 MWh = 1000 kWh, 1 t = 1 000 000 g)`, unit: 't CO₂', solution: sav, tol: Math.max(1, sav * 0.01), attempts: 2, mitigate: 1,
    explain: `(490 − 11) g/kWh · ${de(mwh * 1000, 0)} kWh = ${de(sav, 0)} t CO₂.` };
};

G.env_site = (ctx) => {
  const sites = shuffle([
    { n: 'Ackerland bei Bruck/Leitha', ok: true, info: 'intensive Landwirtschaft, keine Schutzgebiete' },
    { n: 'Hochmoor im Ennstal', ok: false, info: 'Natura-2000-Gebiet, CO₂-Speicher Moor' },
    { n: 'Vogelzugroute am Neusiedler See', ok: false, info: 'Nationalpark, Rastplatz für Zugvögel' },
    { n: 'Gewerbebrache Wiener Neustadt', ok: true, info: 'ehemalige Industriefläche, versiegelt' },
    { n: 'Auwald an der March', ok: false, info: 'Schutzgebiet, seltene Arten' }]).slice(0, 3);
  if (!sites.some(s => s.ok)) sites[0] = { n: 'Gewerbebrache Wiener Neustadt', ok: true, info: 'ehemalige Industriefläche, versiegelt' };
  const items = itemsOf(sites.map(s => `${s.n} – ${s.info}`));
  return { type: 'multi', cat: 'Umwelt', title: 'Umweltverträglichkeit prüfen', prompt: 'Wähle ALLE Standorte, die ökologisch für eine neue Energieanlage geeignet sind.', items, solution: items.filter((it, i) => sites[i].ok).map(i => i.id), mitigate: 1.5,
    explain: 'Schutzgebiete (Natura 2000, Nationalparks, Auwälder, Moore) sind tabu. Vorbelastete Flächen (Äcker, Brachen, Dächer) sind gut geeignet.' };
};

G.env_flood = () => choice({ cat: 'Umwelt', title: 'Hochwasserschutz', prompt: 'Welche Maßnahme schützt langfristig am besten vor Hochwasser und hilft gleichzeitig der Natur?',
  options: ['Renaturierte Auen als Überflutungsflächen', 'Flüsse begradigen', 'Höhere Betonmauern überall', 'Mehr Flächen versiegeln'], correct: 0,
  explain: 'Auen nehmen Wasser wie ein Schwamm auf und geben es langsam ab. Begradigte Flüsse leiten Hochwasser schneller flussabwärts.', mitigate: 1 });

G.env_measure = () => {
  const m = [['Gaskraftwerk durch Windpark ersetzen', 'hoch'], ['Ölheizungen durch Wärmepumpen ersetzen', 'hoch'], ['LED statt Glühbirnen', 'mittel'], ['Standby ausschalten', 'gering'], ['Gebäude dämmen', 'hoch'], ['Handy nachts nicht laden', 'gering']];
  const sel = shuffle(m).slice(0, 5);
  const items = itemsOf(sel.map(s => s[0]));
  const sol = {}; items.forEach((it, i) => sol[it.id] = sel[i][1]);
  return { type: 'sort', cat: 'CO₂', title: 'CO₂-Hebel bewerten', prompt: 'Wie groß ist der CO₂-Hebel dieser Maßnahmen für ganz Österreich?', items: shuffle(items), categories: [{ id: 'hoch', label: 'Hoher Hebel' }, { id: 'mittel', label: 'Mittel' }, { id: 'gering', label: 'Gering' }], solution: sol,
    explain: 'Die großen Hebel sind Strom- und Wärmeerzeugung sowie Gebäude. Kleine Alltagsmaßnahmen sind sinnvoll, aber nicht entscheidend.' };
};

/* ===================== INDUSTRIE ===================== */
G.ind_demand = (ctx, o = {}) => {
  const d = shuffle([['Stahl & Eisen', 22], ['Chemie', 14], ['Papier & Zellstoff', 16], ['Lebensmittel', 7], ['Maschinenbau', 9], ['Glas & Keramik', 6]]).slice(0, 4);
  let best = 0; d.forEach((x, i) => { if (x[1] > d[best][1]) best = i; });
  return Object.assign(choice({ cat: 'Industrie', title: o.analysis ? 'Analyse: Energiebedarf der Industrie' : 'Industriebedarf analysieren', prompt: 'Wo bringt ein Effizienzprogramm die größte absolute Einsparung, wenn überall 10 % gespart werden?',
    table: { head: ['Branche', 'Energiebedarf (TWh/Jahr)'], rows: d.map(x => [x[0], x[1]]) },
    options: d.map(x => x[0]), correct: best,
    explain: `10 % von ${d[best][1]} TWh = ${de(d[best][1] / 10)} TWh. Energieintensive Branchen (Stahl, Papier, Chemie) sind die größten Hebel.`, mitigate: 1 }), o.analysis ? { unlock: 'i_abwaerme', points: 15 } : {});
};

G.ind_motor = () => {
  const P = pick([50, 100, 200]), h = pick([4000, 6000, 8000]), e1 = 90, e2 = 95;
  const sav = (P / (e1 / 100) - P / (e2 / 100)) * h / 1000;
  return { type: 'number', cat: 'Industrie', title: 'Effizienter Motor', prompt: `Ein Motor liefert ${P} kW mechanische Leistung und läuft ${de(h, 0)} h/Jahr. Er wird von ${e1} % auf ${e2} % Wirkungsgrad verbessert. Wie viel MWh Strom spart das pro Jahr? (aufgenommene Leistung = abgegebene / η)`, unit: 'MWh', solution: sav, tol: Math.max(0.5, sav * 0.03), attempts: 2,
    explain: `Vorher ${de(P / 0.9, 1)} kW, nachher ${de(P / 0.95, 1)} kW → ${de(P / 0.9 - P / 0.95, 2)} kW weniger · ${de(h, 0)} h = ${de(sav, 1)} MWh.` };
};

G.ind_loadshift = () => {
  const all = [['Kühlhaus vorkühlen', true], ['Elektrolyse für Wasserstoff', true], ['Wasserpumpen zum Befüllen von Hochbehältern', true], ['Laden von E-Stapler-Akkus', true], ['Hochofen im Dauerbetrieb', false], ['Intensivstation eines Spitals', false], ['Glasschmelzwanne', false]];
  const sel = shuffle(all).slice(0, 5);
  if (!sel.some(s => s[1])) sel[0] = all[0];
  const items = itemsOf(sel.map(s => s[0]));
  return { type: 'multi', cat: 'Industrie', title: 'Lastmanagement', prompt: 'Welche Verbraucher können ihren Strombedarf zeitlich verschieben, wenn gerade wenig Strom da ist? Wähle alle passenden.', items, solution: items.filter((it, i) => sel[i][1]).map(i => i.id), mitigate: 1,
    explain: 'Prozesse mit „eingebautem Speicher“ (Kälte, Wasser, Akkus, Wasserstoff) sind flexibel. Hochöfen und Glaswannen dürfen nicht abkühlen, Spitäler brauchen immer Strom.' };
};

G.ev_industry_cut = () => choice({ cat: 'Krise', title: 'Industrielast senken', prompt: 'Das Stahlwerk braucht 6 EE. Es könnte für 2 Stunden auf 4 EE gehen (Elektroofen drosseln), ein vollständiger Stopp würde den Hochofen beschädigen. Was entscheidest du?',
  options: ['Auf 4 EE drosseln (−2 EE) und Kühlprozesse verschieben', 'Sofort komplett abschalten (−6 EE)', 'Nichts ändern', 'Mehr produzieren, um Vorräte anzulegen'], correct: 0,
  explain: 'Lastmanagement ja – aber ohne Anlagen zu beschädigen. Ein kontrollierter Teilverzicht hilft dem Netz und schützt die Produktion.', mitigate: 1.5, effect: 'demandRelief' });

G.ev_price_industry = () => choice({ cat: 'Krise', title: 'Industrie bei Preisschock', prompt: 'Die Gaspreise explodieren. Welche Maßnahme schützt die Industrie langfristig am besten?',
  options: ['Prozesse elektrifizieren und Abwärme nutzen', 'Mehr Gas auf Vorrat kaufen, solange es teuer ist', 'Produktion ins Ausland verlagern', 'Gar nichts, Preise sinken immer'], correct: 0,
  explain: 'Effizienz und erneuerbarer Strom machen unabhängig von fossilen Preisschwankungen.', mitigate: 1.5 });

/* ===================== KRISE ===================== */
G.ev_deficit = (ctx) => {
  const s = ctx.sim;
  const D = Math.round(s.demand), Pr = Math.round(s.supply - s.storageOut), St = Math.round(s.storagePower);
  const def = Math.max(0, D - Pr - St);
  return { type: 'number', cat: 'Krise', title: 'Energiebedarf berechnen', prompt: `Lagebericht: Bedarf ${D} EE, Kraftwerke liefern ${Pr} EE, die Speicher können maximal ${St} EE einspeisen. Wie viel EE fehlen trotz voller Speicherleistung noch? (0, wenn genug da ist)`, unit: 'EE', solution: def, tol: 0.01, attempts: 2, mitigate: 2,
    explain: `Fehlmenge = Bedarf − Erzeugung − Speicher = ${D} − ${Pr} − ${St} = ${D - Pr - St} → ${def} EE. ${def > 0 ? 'Diese Lücke muss durch Lastsenkung oder Reserve gedeckt werden.' : 'Die Speicher reichen – sie müssen aber eingeschaltet werden!'}` };
};

G.cr_priority = () => {
  const all = [['Krankenhäuser', 'k'], ['Trinkwasserversorgung', 'k'], ['Notruf & Telekommunikation', 'k'], ['Wohnungen & Heizung', 'w'], ['Lebensmittelversorgung', 'w'], ['Bahnverkehr', 'w'], ['Einkaufszentren', 'v'], ['Skilifte & Freizeit', 'v'], ['Leuchtreklamen', 'v']];
  const sel = [pick(all.filter(a => a[1] === 'k')), pick(all.filter(a => a[1] === 'w')), pick(all.filter(a => a[1] === 'v'))];
  shuffle(all).forEach(a => { if (sel.length < 6 && !sel.includes(a)) sel.push(a); });
  const items = itemsOf(sel.map(s => s[0]));
  const sol = {}; items.forEach((it, i) => sol[it.id] = sel[i][1]);
  return { type: 'sort', cat: 'Krise', title: 'Kritische Infrastruktur priorisieren', prompt: 'Bei einem Stromengpass: Wer muss auf jeden Fall versorgt werden?', items: shuffle(items), categories: [{ id: 'k', label: 'Kritisch – immer' }, { id: 'w', label: 'Wichtig' }, { id: 'v', label: 'Verzichtbar' }], solution: sol, mitigate: 2,
    explain: 'Kritische Infrastruktur sichert Leben (Spital, Wasser, Notruf). Danach Grundversorgung. Freizeit und Werbung werden zuerst abgeschaltet.' };
};

G.cr_ration = G.ev_allocate;

G.cr_blackout = () => choice({ cat: 'Krise', title: 'Blackout-Vorsorge', prompt: 'Welche Maßnahme hilft am meisten, nach einem großflächigen Blackout das Netz wieder hochzufahren?',
  options: ['Schwarzstartfähige Wasserkraftwerke, die ohne Netzstrom anfahren', 'Alle Windräder gleichzeitig einschalten', 'Alle Verbraucher sofort wieder einschalten', 'Warten, bis das Ausland hilft'], correct: 0,
  explain: 'Speicher- und Wasserkraftwerke können „schwarz“ starten und das Netz Schritt für Schritt wieder aufbauen. Verbraucher werden dann gestaffelt zugeschaltet.' });

/* ===================== WÄRME ===================== */
G.heat_cop = () => {
  const cop = pick([3, 3.5, 4, 5]), heat = pick([12, 14, 20, 28, 35]);
  return { type: 'number', cat: 'Wärme', title: 'Wärmepumpe berechnen', prompt: `Eine Wärmepumpe hat eine Leistungszahl (COP) von ${de(cop)}. Ein Haus braucht an einem kalten Tag ${heat} kWh Wärme. Wie viel Strom braucht die Wärmepumpe dafür?`, unit: 'kWh', solution: heat / cop, tol: 0.05, attempts: 2, mitigate: 1,
    explain: `Strom = Wärme / COP = ${heat} / ${de(cop)} = ${de(heat / cop, 2)} kWh. Der Rest der Wärme kommt kostenlos aus Luft, Erde oder Grundwasser.` };
};

G.heat_sort = () => {
  const all = [['Ölheizung', 'f'], ['Gastherme', 'f'], ['Kohleofen', 'f'], ['Wärmepumpe mit Ökostrom', 'e'], ['Pelletsheizung', 'e'], ['Solarthermie', 'e'], ['Fernwärme aus Geothermie', 'e']];
  const sel = shuffle(all).slice(0, 6);
  if (!sel.some(s => s[1] === 'f')) sel[0] = all[0];
  const items = itemsOf(sel.map(s => s[0]));
  const sol = {}; items.forEach((it, i) => sol[it.id] = sel[i][1]);
  return { type: 'sort', cat: 'Wärme', title: 'Heizsysteme einordnen', prompt: 'Ordne die Heizsysteme zu.', items: shuffle(items), categories: [{ id: 'e', label: 'Erneuerbar' }, { id: 'f', label: 'Fossil' }], solution: sol,
    explain: 'Öl, Gas und Kohle sind fossil. Wärmepumpen nutzen Umweltwärme, Pellets nachwachsendes Holz, Solarthermie die Sonne.' };
};

G.heat_compare = (ctx, o = {}) => {
  const h = [['Ölkessel', 300], ['Gasbrennwertkessel', 250], ['Wärmepumpe (Strommix Österreich)', 40], ['Pelletskessel', 35]];
  const items = itemsOf(h.map(x => x[0]));
  return Object.assign({ type: 'order', cat: 'Wärme', title: o.analysis ? 'Analyse: Heizsysteme vergleichen' : 'Heizsysteme vergleichen', prompt: 'Sortiere nach CO₂-Ausstoß pro kWh Wärme – vom höchsten (oben) zum niedrigsten (unten).', items: shuffle(items), solution: items.map(i => i.id),
    explain: 'Richtwerte (g CO₂/kWh Wärme): Öl ≈ 300, Gas ≈ 250, Wärmepumpe ≈ 40 (abhängig vom Strommix), Pellets ≈ 35. Der Umstieg von Öl auf Wärmepumpe spart rund 85 %.' }, o.analysis ? { unlock: 'wa_wp', points: 15 } : {});
};

G.ev_heat_save = () => choice({ cat: 'Krise', title: 'Heizenergie sparen', prompt: 'Welche Maßnahme senkt den Heizenergiebedarf eines Hauses am stärksten?',
  options: ['Raumtemperatur um 1 °C senken (≈ −6 %)', 'Fenster dauerhaft kippen', 'Heizkörper mit Möbeln zustellen', 'Thermostat auf Maximum stellen'], correct: 0,
  explain: 'Jedes Grad weniger spart rund 6 % Heizenergie. Stoßlüften statt Kipplüften verhindert, dass Wände auskühlen.', mitigate: 1.5 });

/* ===================== GEBÄUDE ===================== */
G.bld_insul = () => {
  const U = pick([[1.2, 'ungedämmte Altbauwand'], [0.25, 'gedämmte Wand'], [0.8, 'alte Doppelfenster']]), A = pick([100, 120, 150, 200]), dT = pick([20, 25, 30]);
  const Q = U[0] * A * dT;
  return { type: 'number', cat: 'Wärmedämmung', title: 'Wärmeverlust berechnen', prompt: `Eine ${U[1]} hat einen U-Wert von ${de(U[0], 2)} W/(m²·K) und eine Fläche von ${A} m². Innen 20 °C, außen ${20 - dT} °C. Wie groß ist der Wärmeverlust? Q = U · A · ΔT`, unit: 'W', solution: Q, tol: Math.max(1, Q * 0.01), attempts: 2, mitigate: 1,
    explain: `Q = ${de(U[0], 2)} · ${A} · ${dT} = ${de(Q, 0)} W. Eine gute Dämmung (U ≈ 0,2) senkt den Verlust gegenüber einem Altbau (U ≈ 1,2) auf ein Sechstel.` };
};

G.bld_fresser = () => {
  const all = [['Glühbirne 60 W', true], ['Kühlschrank Baujahr 1998', true], ['Fenster dauerhaft gekippt im Winter', true], ['Fernseher dauerhaft im Standby', true], ['Ungedämmte Warmwasserleitungen', true], ['LED-Lampe 8 W', false], ['Wärmepumpentrockner', false], ['Induktionskochfeld', false]];
  const sel = shuffle(all).slice(0, 6);
  if (!sel.some(s => !s[1])) sel[0] = all[5];
  const items = itemsOf(sel.map(s => s[0]));
  return { type: 'multi', cat: 'Energieeffizienz', title: 'Energiefresser finden', prompt: 'Markiere alle Energiefresser in diesem Haushalt.', items, solution: items.filter((it, i) => sel[i][1]).map(i => i.id), mitigate: 1,
    explain: 'Alte Geräte, Standby und Wärmeverluste durch Lüften oder ungedämmte Leitungen verschwenden Energie. LED, Wärmepumpentrockner und Induktion sind effiziente Alternativen.' };
};

G.bld_led = () => {
  const n = pick([10, 20, 50]), h = pick([1000, 1500, 2000]);
  const sav = n * (60 - 8) * h / 1000;
  return { type: 'number', cat: 'Energieeffizienz', title: 'LED statt Glühbirne', prompt: `In einer Schule werden ${n} Glühbirnen (60 W) durch LED-Lampen (8 W) ersetzt. Die Lampen leuchten ${de(h, 0)} Stunden pro Jahr. Wie viele kWh werden jährlich gespart?`, unit: 'kWh', solution: sav, tol: 1, attempts: 2,
    explain: `${n} · (60 − 8) W · ${de(h, 0)} h = ${de(sav, 0)} kWh. Glühbirnen wandeln über 90 % der Energie in Wärme statt Licht um.` };
};

G.bld_prio = () => {
  const m = [['Dach dämmen', 5], ['Fenster tauschen', 3], ['Fassade dämmen', 4], ['Kellerdecke dämmen', 2]];
  const items = itemsOf(m.map(x => x[0] + ` (spart ${x[1]} Einheiten)`));
  const sorted = items.map((it, i) => ({ id: it.id, v: m[i][1] })).sort((a, b) => b.v - a.v).map(x => x.id);
  return { type: 'order', cat: 'Wärmedämmung', title: 'Sanierung planen', prompt: 'Ein Altbau soll Schritt für Schritt saniert werden. Sortiere die Maßnahmen nach Einsparung – größte zuerst (oben).', items: shuffle(items), solution: sorted,
    explain: 'Warme Luft steigt nach oben – über das Dach geht in Altbauten oft am meisten Wärme verloren. Dämmung und Fenster sollte man aufeinander abstimmen.' };
};

G.ev_households = () => choice({ cat: 'Krise', title: 'Haushalte schützen', prompt: 'Während der Krise drohen regionale Abschaltungen. Wie sicherst du die Versorgung der Bevölkerung am besten?',
  options: ['Sparappell + Warmwasser und Waschen zeitlich verschieben, Heizung bleibt an', 'Alle Haushalte für 6 Stunden abschalten', 'Strompreise für Haushalte verdoppeln', 'Nur Wien versorgen'], correct: 0,
  explain: 'Flexible Lasten (Boiler, Waschmaschine, E-Auto) verschieben entlastet das Netz, ohne Grundbedürfnisse zu gefährden.', mitigate: 1.5, effect: 'demandRelief' });

/* ===================== VERKEHR ===================== */
G.tr_ev = () => {
  const cons = pick([15, 16, 18, 20]), km = pick([30, 40, 50]), cars = pick([0.5, 1, 2]);
  const gwh = cons / 100 * km * cars * 1e6 / 1e6;
  return { type: 'number', cat: 'Verkehr', title: 'Strombedarf von E-Autos', prompt: `Ein E-Auto braucht ${cons} kWh pro 100 km und fährt ${km} km am Tag. Wie viel Strom brauchen ${de(cars)} Mio solcher Autos pro Tag? (1 GWh = 1 000 000 kWh)`, unit: 'GWh', solution: gwh, tol: 0.05, attempts: 2,
    explain: `${cons}/100 · ${km} km = ${de(cons * km / 100, 1)} kWh pro Auto · ${de(cars)} Mio = ${de(gwh, 2)} GWh pro Tag.` };
};

G.tr_eff = () => choice({ cat: 'Verkehr', title: 'Wirkungsgrad von Antrieben', prompt: 'Wie viel Prozent der Energie im Tank bzw. Akku wird ungefähr in Bewegung umgesetzt?',
  options: ['E-Auto ≈ 85 %, Verbrenner ≈ 30 %', 'E-Auto ≈ 30 %, Verbrenner ≈ 85 %', 'Beide ≈ 50 %', 'Beide fast 100 %'], correct: 0,
  explain: 'Verbrennungsmotoren verlieren den Großteil als Abwärme. Elektromotoren sind sehr effizient und gewinnen beim Bremsen sogar Energie zurück (Rekuperation).' });

G.tr_charge = () => choice({ cat: 'Verkehr', title: 'Wann sollen E-Autos laden?', prompt: 'Im Frühling an einem sonnigen Tag: Wann ist das Laden vieler E-Autos für das Netz am günstigsten?',
  options: ['Mittags, wenn viel Solarstrom da ist', 'Um 18 Uhr, wenn alle nach Hause kommen', 'Alle gleichzeitig um 7 Uhr früh', 'Egal, das Netz hat immer genug'], correct: 0,
  explain: 'Gesteuertes Laden (Smart Charging) nutzt Überschüsse und vermeidet die Abendspitze, wenn ohnehin viel verbraucht wird.', mitigate: 1, effect: 'demandRelief' });

G.tr_compare = () => {
  const items = itemsOf(['Flugzeug (Kurzstrecke)', 'Auto mit Verbrennungsmotor', 'E-Auto', 'Bahn (Ökostrom)']);
  return { type: 'order', cat: 'Verkehr', title: 'CO₂ pro Personenkilometer', prompt: 'Sortiere nach CO₂ pro Person und Kilometer – höchster Wert oben.', items: shuffle(items), solution: items.map(i => i.id),
    explain: 'Richtwerte: Flug ≈ 250 g, Verbrenner ≈ 150 g, E-Auto ≈ 50 g, Bahn in Österreich ≈ 10 g pro Personenkilometer.' };
};

/* ===================== FORSCHUNG ===================== */
G.res_eval = () => {
  const q = pick([
    ['Welche Technologie eignet sich, um Sommerstrom bis in den Winter zu speichern?', ['Grüner Wasserstoff', 'Lithium-Batterie', 'Superkondensator', 'Schwungrad'], 0, 'Batterien und Schwungräder entladen sich bzw. sind für große Mengen zu teuer. Wasserstoff kann monatelang gespeichert werden.'],
    ['Was ist der Vorteil von Tandem-Solarzellen (Perowskit auf Silizium)?', ['Höherer Wirkungsgrad, da mehr Lichtfarben genutzt werden', 'Sie brauchen kein Licht', 'Sie speichern Strom', 'Sie sind aus Kohle'], 0, 'Zwei Schichten nutzen unterschiedliche Teile des Sonnenspektrums – Labore erreichen über 30 %.'],
    ['Was macht ein Elektrolyseur?', ['Spaltet Wasser mit Strom in Wasserstoff und Sauerstoff', 'Verbrennt Wasserstoff', 'Speichert Strom in Salz', 'Kühlt Batterien'], 0, 'Elektrolyse: 2 H₂O → 2 H₂ + O₂. Die Brennstoffzelle macht später wieder Strom daraus.']]);
  return choice({ cat: 'Forschung', title: 'Technologie bewerten', prompt: q[0], options: q[1], correct: q[2], explain: q[3], mitigate: 1 });
};

G.res_h2 = () => {
  const e = pick([100, 200, 500]);
  return { type: 'number', cat: 'Forschung', title: 'Wasserstoff-Kette', prompt: `Aus ${e} MWh Überschussstrom wird per Elektrolyse Wasserstoff gemacht (Wirkungsgrad 70 %). Später erzeugt eine Brennstoffzelle daraus Strom (Wirkungsgrad 50 %). Wie viel Strom kommt am Ende heraus?`, unit: 'MWh', solution: e * 0.35, tol: 0.5, attempts: 2, mitigate: 1,
    explain: `${e} · 0,7 · 0,5 = ${de(e * 0.35)} MWh – nur 35 %! Wasserstoff lohnt sich dort, wo es keine direkte Alternative gibt (Stahl, Langzeitspeicher).` };
};

G.res_perov = () => {
  const A = pick([1.6, 2]), eta = pick([22, 30]);
  return { type: 'number', cat: 'Forschung', title: 'Neue Solarzellen', prompt: `Ein Modul hat ${de(A)} m². Bei 1000 W/m² und ${eta} % Wirkungsgrad: Welche Leistung liefert es?`, unit: 'W', solution: A * 1000 * eta / 100, tol: 1, attempts: 2,
    explain: `${de(A)} · 1000 · ${eta / 100} = ${de(A * 10 * eta, 0)} W.` };
};

/* ===================== KOMMUNIKATION ===================== */
G.com_message = () => {
  const q = pick([
    ['Ein Windpark wird gebaut. Welche Botschaft überzeugt die Anrainer am ehesten?', ['Ehrliche Fakten, Schallgutachten und Beteiligung am Ertrag', '„Wer dagegen ist, ist gegen Klimaschutz!“', 'Gar nicht informieren, um Proteste zu vermeiden', '„Windräder sind völlig lautlos.“'], 0, 'Transparenz und Mitbestimmung schaffen Akzeptanz. Übertreibungen oder Verschweigen zerstören Vertrauen.'],
    ['Die Energiepreise steigen. Was sagst du der Bevölkerung?', ['Ursache erklären, Entlastungen und konkrete Spartipps nennen', '„Alles halb so schlimm.“', 'Die Schuld nur anderen Ländern geben', 'Keine Stellungnahme'], 0, 'Gute Krisenkommunikation ist ehrlich, konkret und zeigt, was jeder tun kann.'],
    ['Es droht ein Strommangel. Wie warnst du die Bevölkerung?', ['Ruhig informieren: Was passiert, was kann ich tun, wo gibt es Hilfe', 'Panik schüren, damit alle sparen', 'Erst nach dem Blackout informieren', 'Nur über soziale Medien Gerüchte streuen'], 0, 'Klare, ruhige Information verhindert Panik und Hamsterkäufe – und Sparappelle wirken.']]);
  return choice({ cat: 'Kommunikation', title: 'Bevölkerung informieren', prompt: q[0], options: q[1], correct: q[2], explain: q[3], mitigate: 1.5, effect: 'acceptance' });
};

G.com_myth = () => {
  const all = [['Ein Windrad erzeugt die Energie für seine Herstellung in weniger als einem Jahr zurück.', 'f'], ['PV-Anlagen erzeugen bei Bewölkung überhaupt keinen Strom.', 'm'], ['Wärmepumpen funktionieren auch bei −10 °C.', 'f'], ['E-Autos haben über ihr ganzes Leben meist eine bessere CO₂-Bilanz als Verbrenner.', 'f'], ['Für die Energiewende reicht es, nur Solaranlagen zu bauen.', 'm'], ['Speicher erzeugen selbst Energie.', 'm'], ['Wasserkraft ist in Österreich die größte Stromquelle.', 'f']];
  const sel = shuffle(all).slice(0, 4);
  const items = itemsOf(sel.map(s => s[0]));
  const sol = {}; items.forEach((it, i) => sol[it.id] = sel[i][1]);
  return { type: 'sort', cat: 'Kommunikation', title: 'Faktencheck', prompt: 'In sozialen Medien kursieren Behauptungen. Ordne zu: Fakt oder Mythos?', items: shuffle(items), categories: [{ id: 'f', label: 'Fakt' }, { id: 'm', label: 'Mythos' }], solution: sol, mitigate: 1.5, effect: 'acceptance',
    explain: 'Windräder amortisieren sich energetisch in 3–12 Monaten. PV liefert auch bei Wolken Strom (deutlich weniger). Speicher verschieben Energie nur – sie erzeugen keine.' };
};

G.com_poll = (ctx, o = {}) => {
  const n = pick([800, 1000, 1200, 1500]), pct = pick([55, 62, 68, 72]);
  const yes = Math.round(n * pct / 100);
  return Object.assign({ type: 'number', cat: 'Kommunikation', title: o.analysis ? 'Analyse: Umfrage auswerten' : 'Umfrage auswerten', prompt: `In einer Umfrage unterstützen ${yes} von ${n} Befragten den Ausbau der Windkraft. Wie viel Prozent sind das? (auf ganze Prozent runden)`, unit: '%', solution: Math.round(yes / n * 100), tol: 0.6, attempts: 2,
    explain: `${yes} / ${n} = ${de(yes / n * 100, 1)} % ≈ ${Math.round(yes / n * 100)} %.` }, o.analysis ? { points: 15 } : {});
};

/* ===================== KANZLER ===================== */
G.kz_problem = (ctx, o = {}) => {
  const s = ctx.sim, goal = ctx.goals;
  const gaps = [
    ['Zu wenig erneuerbarer Strom', (goal.renew - s.renewShare) / goal.renew],
    ['CO₂-Ausstoß zu hoch', (s.co2 - goal.co2) / goal.co2],
    ['Netzstabilität zu niedrig', (goal.stability - s.stability) / goal.stability],
    ['Budget / Schulden', s.budget < 0 ? -s.budget / 10 : -1],
    ['Unzufriedene Bevölkerung', (goal.satisfaction - s.satisfaction) / goal.satisfaction]];
  let best = 0; gaps.forEach((g, i) => { if (g[1] > gaps[best][1]) best = i; });
  const all = gaps[best][1] <= 0;
  const options = gaps.map(g => g[0]).concat(['Alle Ziele im grünen Bereich']);
  return Object.assign(choice({ cat: 'Strategie', title: o.analysis ? 'Analyse: Lagebild der Regierung' : 'Lagebild: größtes Problem', prompt: 'Vergleiche die aktuellen Werte mit den Zielen. Wo ist die (relative) Abweichung vom Ziel am größten?',
    table: { head: ['Kennzahl', 'Aktuell', 'Ziel'], rows: [['Erneuerbaren-Anteil', de(s.renewShare, 0) + ' %', '≥ ' + goal.renew + ' %'], ['CO₂-Index', de(s.co2, 0), '≤ ' + goal.co2], ['Netzstabilität', de(s.stability, 0) + ' %', '≥ ' + goal.stability + ' %'], ['Budget', de(s.budget) + ' Mrd €', '≥ 0'], ['Zufriedenheit', de(s.satisfaction, 0) + ' %', '≥ ' + goal.satisfaction + ' %']] },
    options, correct: all ? 5 : best,
    explain: 'Relative Abweichung = (Ziel − Ist) / Ziel. ' + (all ? 'Alle Werte erfüllen derzeit die Ziele.' : `Größte Lücke: ${gaps[best][0]}. Hier sollte die Regierung jetzt ansetzen – sprich die zuständigen Ministerien an!`) }), o.analysis ? { points: 15 } : {});
};

G.kz_share = (ctx) => {
  const r = rint(40, 80), f = rint(15, 50);
  return { type: 'number', cat: 'Strategie', title: 'Erneuerbaren-Anteil', prompt: `Österreich erzeugt gerade ${r} EE aus erneuerbaren Quellen und ${f} EE aus fossilen Kraftwerken. Wie hoch ist der Erneuerbaren-Anteil in Prozent? (auf ganze Zahl runden)`, unit: '%', solution: Math.round(r / (r + f) * 100), tol: 0.6, attempts: 2,
    explain: `${r} / (${r} + ${f}) = ${de(r / (r + f) * 100, 1)} %.` };
};

G.kz_strategy = () => {
  const items = itemsOf(['Energie sparen & Effizienz steigern', 'Erneuerbare Erzeugung ausbauen', 'Netze und Speicher ausbauen', 'Fossile Kraftwerke stilllegen']);
  return { type: 'order', cat: 'Strategie', title: 'Reihenfolge der Energiewende', prompt: 'In welcher Reihenfolge sollte eine Regierung vorgehen, damit die Versorgung immer sicher bleibt? (oben = zuerst)', items: shuffle(items), solution: items.map(i => i.id),
    explain: 'Was man nicht verbraucht, muss man nicht erzeugen. Dann Ersatz schaffen und transportieren/speichern können – erst danach fossile Kraftwerke abschalten. Sonst droht Strommangel.' };
};

G.ev_coordinate = (ctx) => {
  const ev = ctx.event ? ctx.event.name : 'die Krise';
  return choice({ cat: 'Krise', title: 'Regierung koordinieren', prompt: `Als Regierungschef/in musst du ${ev} koordinieren. Was ist der beste erste Schritt?`,
    options: ['Lagebild einholen, Aufgaben klar an die zuständigen Ministerien verteilen, Bevölkerung informieren', 'Alle Entscheidungen allein treffen', 'Abwarten, bis die Krise vorbei ist', 'Sofort alle Kraftwerke bauen, die möglich sind'], correct: 0,
    explain: 'Gutes Krisenmanagement: Lage verstehen, Zuständigkeiten klären, gemeinsam handeln, transparent kommunizieren. Schreib jetzt den Ministerien eine Nachricht!', mitigate: 1.5 });
};

/* ===================== POOLS ===================== */
const POOLS = {
  kanzler: ['kz_problem', 'kz_share', 'kz_strategy', 'g_sort_sources', 'g_co2_order', 'fin_efficiency', 'grid_loss'],
  solar: ['sol_site', 'sol_power', 'sol_chain', 'sol_parts', 'sol_yield', 'sol_angle', 'sol_heat'],
  wind: ['wind_cube', 'wind_site', 'wind_cutout', 'wind_energy', 'wind_betz', 'g_co2_order'],
  wasser: ['hyd_power', 'hyd_turbine', 'hyd_compare', 'hyd_eco', 'hyd_drought', 'g_sort_sources'],
  speicher: ['sto_compare', 'sto_hours', 'sto_roundtrip', 'sto_homes', 'sto_mode', 'res_h2'],
  netz: ['grid_bottleneck', 'grid_connect', 'grid_capacity', 'grid_kirchhoff', 'grid_loss'],
  finanzen: ['fin_budget', 'fin_efficiency', 'fin_knapsack', 'fin_payback', 'ev_price_calc'],
  umwelt: ['env_co2calc', 'g_co2_order', 'env_site', 'env_measure', 'env_flood', 'g_sort_sources'],
  industrie: ['ind_demand', 'ind_motor', 'ind_loadshift', 'g_energy', 'fin_payback'],
  krise: ['ev_deficit', 'cr_priority', 'cr_ration', 'cr_blackout', 'sto_hours'],
  waerme: ['heat_cop', 'heat_sort', 'heat_compare', 'bld_insul', 'ev_heat_save'],
  komm: ['com_message', 'com_myth', 'com_poll', 'kz_share'],
  verkehr: ['tr_ev', 'tr_eff', 'tr_charge', 'tr_compare', 'g_energy'],
  gebaeude: ['bld_fresser', 'bld_insul', 'bld_led', 'bld_prio', 'heat_cop'],
  forschung: ['res_eval', 'res_h2', 'res_perov', 'sto_compare', 'wind_betz']
};
const ANALYSIS = {
  kanzler: 'kz_problem', solar: 'sol_site', wind: 'wind_site', wasser: 'hyd_compare', speicher: 'sto_compare', netz: 'grid_bottleneck',
  finanzen: 'fin_budget', umwelt: 'g_co2_order', industrie: 'ind_demand', krise: 'cr_priority', waerme: 'heat_compare', komm: 'com_poll',
  verkehr: 'tr_eff', gebaeude: 'bld_fresser', forschung: 'res_eval'
};
// Generische Krisenaufgaben für alle, die nicht direkt zuständig sind
const CRISIS_GENERIC = ['ev_deficit', 'cr_priority', 'ev_households', 'com_myth', 'env_co2calc', 'sto_hours', 'grid_capacity', 'heat_cop', 'hyd_power', 'fin_payback'];

// Finale Mission: Aufgaben, deren Antwort auf die Code-Ziffer endet (Einerstelle)
function finalStations(digits, sim) {
  const D = Math.max(60, Math.round(sim.demand));
  const st = [];
  const mk = (id, title, theme, question, unit, answer, pieces, explain) => ({ id, title, theme, question, unit, answer, pieces, explain });
  digits.forEach((d, idx) => {
    const N = 10 + d;
    if (idx === 0) {
      const S = 6 + (D % 5); const Pp = D - N - S;
      st.push(mk('s1', 'Station A · Versorgungslücke', 'Energiequellen & Speicher', 'Wie viele EE fehlen nach dem Einsatz aller Speicher noch?', 'EE', N,
        [`Der Strombedarf Österreichs liegt bei ${D} EE.`, `Alle Kraftwerke zusammen liefern ${Pp} EE.`, `Die Speicher können ${S} EE einspeisen.`], `${D} − ${Pp} − ${S} = ${N}`));
    } else if (idx === 1) {
      st.push(mk('s2', 'Station B · Photovoltaik', 'Photovoltaik', 'Welche Leistung in MW liefert der neue Solarpark bei voller Sonne?', 'MW', N,
        [`Die Modulfläche beträgt ${(N * 5000).toLocaleString('de-AT')} m².`, 'Der Wirkungsgrad der Module beträgt 20 %.', 'Die Sonneneinstrahlung beträgt 1000 W pro m².'], `${N * 5000} m² · 1000 W/m² · 0,2 = ${N} MW`));
    } else if (idx === 2) {
      st.push(mk('s3', 'Station C · Wasserkraft', 'Wasserkraft', 'Welche Leistung in MW liefert das Kraftwerk? (P = ρ · g · Q · h · η, ρ = 1000 kg/m³, g = 10 m/s²)', 'MW', N,
        [`Durch die Turbine fließen ${N} m³ Wasser pro Sekunde.`, 'Die Fallhöhe beträgt 125 m.', 'Der Wirkungsgrad beträgt 80 %.'], `1000 · 10 · ${N} · 125 · 0,8 W = ${N} MW`));
    } else if (idx === 3) {
      const L = pick([20, 25, 40, 50]);
      st.push(mk('s4', 'Station D · Speicher & Netz', 'Stromspeicherung & Stromnetz', 'Wie viele Stunden kann der Speicher die vom Netz abgeschnittene Region allein versorgen?', 'h', N,
        [`Der Pumpspeicher hat ${N * L} MWh nutzbare Energie.`, `Die abgeschnittene Region braucht ${L} MW.`, 'Die Ersatzleitung ist geschaltet – die Energie kommt vollständig an.'], `${N * L} MWh / ${L} MW = ${N} h`));
    } else {
      st.push(mk('s5', 'Station E · Wärmedämmung', 'Energieeffizienz & Wärmedämmung', 'Wie viele kW Wärme verliert die Fassade? (Q = U · A · ΔT, Ergebnis in kW)', 'kW', N,
        [`Die Fassade ist ${N * 200} m² groß.`, 'Der U-Wert der gedämmten Wand beträgt 0,25 W/(m²·K).', 'Innen sind es 20 °C, außen 0 °C.'], `0,25 · ${N * 200} · 20 = ${N * 1000} W = ${N} kW`));
    }
  });
  return st;
}

module.exports = { G, POOLS, ANALYSIS, CRISIS_GENERIC, finalStations, shuffle, pick, rint, de };

};
defs["../public/js/mapdata"]=function(module,exports,require){
/* Gemeinsame Kartendaten (Server + Browser). Koordinaten: [Längengrad, Breitengrad] */
(function (root) {
  const W = 1000, H = 540;
  function proj(lon, lat) {
    return [Math.round(((lon - 9.4) * 0.676 * 187) * 10) / 10, Math.round(((49.15 - lat) * 187) * 10) / 10];
  }
  const OUTLINE = [[9.55,47.53],[9.75,47.58],[9.97,47.55],[10.2,47.38],[10.45,47.56],[10.9,47.5],[11.25,47.42],[11.6,47.58],[12.2,47.7],[12.5,47.68],[12.75,47.67],[12.95,47.52],[13.08,47.7],[13.0,47.85],[12.92,47.95],[12.98,48.2],[13.3,48.3],[13.45,48.57],[13.84,48.77],[14.3,48.55],[14.7,48.6],[15.03,49.02],[15.6,48.9],[16.1,48.75],[16.5,48.78],[16.9,48.6],[16.95,48.3],[17.08,48.12],[17.16,48.0],[17.05,47.85],[17.05,47.7],[16.75,47.68],[16.65,47.6],[16.45,47.4],[16.5,47.2],[16.3,47.0],[16.05,46.85],[16.0,46.68],[15.65,46.7],[15.4,46.65],[15.0,46.6],[14.6,46.43],[14.15,46.44],[13.7,46.52],[13.3,46.56],[12.9,46.62],[12.4,46.7],[12.15,46.9],[11.75,46.97],[11.5,47.0],[11.1,46.9],[10.75,46.8],[10.47,46.86],[10.1,46.85],[9.85,46.95],[9.6,47.05],[9.53,47.27]];

  const STATES = {
    V: { name: 'Vorarlberg', seeds: [[9.85,47.25],[9.8,47.45]] },
    T: { name: 'Tirol', seeds: [[10.6,47.2],[11.4,47.27],[12.0,47.45],[10.9,47.05],[11.8,47.15],[12.5,46.88],[12.3,46.78]] },
    S: { name: 'Salzburg', seeds: [[13.05,47.8],[13.2,47.35],[12.8,47.25],[13.6,47.2],[12.95,47.45]] },
    O: { name: 'Oberösterreich', seeds: [[14.0,48.2],[13.5,48.2],[14.3,48.5],[13.7,47.8],[14.4,47.8],[13.3,48.0]] },
    N: { name: 'Niederösterreich', seeds: [[15.6,48.3],[15.2,48.6],[16.0,48.6],[15.7,47.9],[16.1,47.85],[16.7,48.3],[15.1,48.05],[16.6,48.6]] },
    W: { name: 'Wien', seeds: [[16.37,48.21]] },
    B: { name: 'Burgenland', seeds: [[16.75,47.85],[16.4,47.4],[16.25,47.08],[16.6,47.65]] },
    St: { name: 'Steiermark', seeds: [[15.4,47.1],[14.6,47.3],[15.0,47.5],[15.8,47.2],[14.0,47.45],[15.6,46.85]] },
    K: { name: 'Kärnten', seeds: [[14.3,46.7],[13.6,46.8],[14.8,46.7],[13.2,46.85]] }
  };

  const CITIES = [
    { id: 'wien', name: 'Wien', ll: [16.37,48.21], cap: true, state: 'W' },
    { id: 'graz', name: 'Graz', ll: [15.44,47.07], state: 'St' },
    { id: 'linz', name: 'Linz', ll: [14.29,48.31], state: 'O' },
    { id: 'salzburg', name: 'Salzburg', ll: [13.04,47.8], state: 'S' },
    { id: 'innsbruck', name: 'Innsbruck', ll: [11.39,47.27], state: 'T' },
    { id: 'klagenfurt', name: 'Klagenfurt', ll: [14.31,46.62], state: 'K' },
    { id: 'stpoelten', name: 'St. Pölten', ll: [15.63,48.2], state: 'N' },
    { id: 'bregenz', name: 'Bregenz', ll: [9.75,47.5], state: 'V' },
    { id: 'eisenstadt', name: 'Eisenstadt', ll: [16.52,47.85], state: 'B' },
    { id: 'lienz', name: 'Lienz', ll: [12.77,46.83], state: 'T' }
  ];

  // Hochspannungsleitungen (Spielwerte, Kapazität und Grundlast in Energieeinheiten EE)
  const LINES = [
    { id: 'L1', name: 'Arlberg (Bregenz–Innsbruck)', a: 'bregenz', b: 'innsbruck', cap: 14, base: 9 },
    { id: 'L2', name: 'Inntal (Innsbruck–Salzburg)', a: 'innsbruck', b: 'salzburg', cap: 16, base: 12 },
    { id: 'L3', name: 'Salzburgleitung (Salzburg–Linz)', a: 'salzburg', b: 'linz', cap: 18, base: 19 },
    { id: 'L4', name: 'Donauachse West (Linz–St. Pölten)', a: 'linz', b: 'stpoelten', cap: 22, base: 16 },
    { id: 'L5', name: 'Donauachse Ost (St. Pölten–Wien)', a: 'stpoelten', b: 'wien', cap: 24, base: 17 },
    { id: 'L6', name: 'Wien–Burgenland', a: 'wien', b: 'eisenstadt', cap: 15, base: 11 },
    { id: 'L7', name: 'Südbahn (Wien–Graz)', a: 'wien', b: 'graz', cap: 18, base: 13 },
    { id: 'L8', name: 'Koralm (Graz–Klagenfurt)', a: 'graz', b: 'klagenfurt', cap: 14, base: 15 },
    { id: 'L9', name: 'Tauern (Salzburg–Klagenfurt)', a: 'salzburg', b: 'klagenfurt', cap: 13, base: 10 },
    { id: 'L10', name: 'Drautal (Klagenfurt–Lienz)', a: 'klagenfurt', b: 'lienz', cap: 10, base: 6 },
    { id: 'L11', name: 'Pyhrn (Linz–Graz)', a: 'linz', b: 'graz', cap: 13, base: 9 },
    { id: 'L12', name: 'Burgenland-Süd (Eisenstadt–Graz)', a: 'eisenstadt', b: 'graz', cap: 10, base: 11 }
  ];

  // Bestehende Anlagen 2040 (Spielwerte)
  const PLANTS = [
    { id: 'p_simmering', name: 'Gaskraftwerk Simmering', type: 'fossil', ll: [16.43,48.15], cap: 18 },
    { id: 'p_mellach', name: 'Gaskraftwerk Mellach', type: 'fossil', ll: [15.48,46.93], cap: 15 },
    { id: 'p_timelkam', name: 'Gaskraftwerk Timelkam', type: 'fossil', ll: [13.6,48.0], cap: 12 },
    { id: 'p_donau', name: 'Donaukraftwerke', type: 'hydro', ll: [15.05,48.17], cap: 18 },
    { id: 'p_kaprun', name: 'Speicherkraftwerk Kaprun', type: 'hydro', ll: [12.72,47.22], cap: 8 },
    { id: 'p_malta', name: 'Kraftwerk Malta', type: 'hydro', ll: [13.4,47.05], cap: 5 },
    { id: 'p_inn', name: 'Innkraftwerke', type: 'hydro', ll: [11.05,47.25], cap: 4 },
    { id: 'p_parndorf', name: 'Windpark Parndorf', type: 'wind', ll: [16.85,47.98], cap: 7 },
    { id: 'p_weinviertel', name: 'Windpark Weinviertel', type: 'wind', ll: [16.45,48.58], cap: 3 },
    { id: 'p_pv_st', name: 'PV Südsteiermark', type: 'solar', ll: [15.65,46.8], cap: 2 },
    { id: 'p_pv_noe', name: 'PV Tullnerfeld', type: 'solar', ll: [15.95,48.33], cap: 2 },
    { id: 'p_pv_ooe', name: 'PV Eferding', type: 'solar', ll: [14.0,48.32], cap: 2 },
    { id: 'p_bio', name: 'Biomasse Mürztal', type: 'bio', ll: [15.4,47.5], cap: 4 },
    { id: 'p_pump', name: 'Pumpspeicher Kaprun-Limberg', type: 'storage', ll: [12.6,47.15], cap: 10 }
  ];

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function buildHexes(r) {
    r = r || 12;
    const poly = OUTLINE.map(p => proj(p[0], p[1]));
    const seeds = [];
    Object.keys(STATES).forEach(k => STATES[k].seeds.forEach(s => seeds.push({ k, p: proj(s[0], s[1]) })));
    const wien = proj(16.37, 48.21);
    const hexes = [];
    const w = Math.sqrt(3) * r, vs = 1.5 * r;
    let row = 0;
    for (let y = r; y < H; y += vs, row++) {
      for (let x = (row % 2 ? w / 2 : 0) + w / 2; x < W; x += w) {
        if (!pointInPoly(x, y, poly)) continue;
        let best = null, bd = 1e9;
        const dw = Math.hypot(x - wien[0], y - wien[1]);
        if (dw < r * 1.6) { best = 'W'; } else {
          seeds.forEach(s => { if (s.k === 'W') return; const d = Math.hypot(x - s.p[0], y - s.p[1]); if (d < bd) { bd = d; best = s.k; } });
        }
        hexes.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, s: best });
      }
    }
    return hexes;
  }

  function hexPath(x, y, r) {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 180 * (60 * i - 30);
      d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }

  const api = { W, H, proj, OUTLINE, STATES, CITIES, LINES, PLANTS, buildHexes, hexPath, pointInPoly };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MAPDATA = api;
})(this);

};
defs["./engine"]=function(module,exports,require){
// Spiel-Engine: Zustand, Simulation, Aktionen, Ansichten
const D = require('./data');
const TK = require('./tasks');
const MAP = require('../public/js/mapdata');

const MIN_BY_ID = Object.fromEntries(D.MINISTRIES.map(m => [m.id, m]));
const PROJ_BY_ID = Object.fromEntries(D.PROJECTS.map(p => [p.id, p]));
const ALT = { pv_ennstal: 'pv_gewerbe', w_tauern: 'w_gleinalm', h_ybbs: 'h_revital' };
const START = { solar: 6, wind: 10, hydro: 35, bio: 4, fossil: 45, heat: 20, traffic: 16, industry: 10 };
const STORAGE_TU = 30; // 1 Zeiteinheit Speicher = 30 s
const FOCUS = { erzeugung: ['erzeugung'], netzspeicher: ['netz', 'speicher'], effizienz: ['effizienz', 'waerme', 'verkehr'], gesellschaft: ['gesellschaft', 'finanzen', 'forschung'] };
const FOCUS_NAMES = { erzeugung: 'Erneuerbare Erzeugung', netzspeicher: 'Netze & Speicher', effizienz: 'Effizienz, Wärme & Verkehr', gesellschaft: 'Bevölkerung & Innovation' };

const r1 = x => Math.round(x * 10) / 10;
const deDec = str => String(str).replace(/(\d)\.(\d)/g, '$1,$2');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const now = () => Date.now();

function freshState(config) {
  const cfg = Object.assign({ players: 12, duration: 45, difficulty: 'normal', periods: 2, code: '47215', ttsOn: true }, config || {});
  const diff = D.DIFFICULTY[cfg.difficulty] || D.DIFFICULTY.normal;
  const projects = {};
  D.PROJECTS.forEach(p => { projects[p.id] = { status: p.unlock === 'start' ? 'available' : 'locked', cooldownUntil: 0 }; });
  return {
    v: 1, seq: 1, status: 'lobby', config: cfg, elapsed: 0, phaseIdx: 0, period: 1, projectsOpen: false,
    players: {}, order: [],
    country: {
      solarCap: START.solar, windCap: START.wind, hydroCap: START.hydro, bioCap: START.bio, fossilCap: START.fossil, h2Cap: 0,
      storageCap: 10, power: 6, charge: 6, gridCap: 112, lineCapAdd: {}, lineAdd: {}, damaged: {}, stability: 62, stabBonus: 0,
      demandAdj: 0, effSaved: 0, heat: START.heat, traffic: START.traffic, industry: START.industry,
      budget: diff.budget, invested: 0, satisfaction: 55, acceptance: 55, protests: 0, blackouts: 0, resilience: 0, solarF: 0,
      storageBridged: 0, lastBlackout: -999, blackoutRegion: null, blackoutUntil: 0
    },
    sim: {}, storageMode: 'laden', crisisLevel: 0, industryShift: false, focus: null, focusUntil: 0, commCooldown: 0, focusCooldown: 0,
    projects, requests: {}, votes: {}, messages: [], ticker: [], fx: [],
    events: { active: [], history: [], scheduled: [] }, mods: [],
    final: { status: 'locked', stations: [], crisisScore: 0, goals: null, rescue: null, codeRevealed: false },
    history: [], log: [], results: null, endedAt: null
  };
}

class Game {
  constructor(saved) {
    this.s = saved || freshState();
    this.dirty = true;
  }
  get diff() { return D.DIFFICULTY[this.s.config.difficulty] || D.DIFFICULTY.normal; }
  get T() { return this.s.config.duration * 60; }
  get scale() { return this.s.config.duration / 45; }
  id(prefix) { return prefix + (this.s.seq++); }
  goals() {
    const d = this.s.config.difficulty;
    return { renew: d === 'leicht' ? 65 : d === 'schwer' ? 75 : 70, co2: d === 'leicht' ? 72 : d === 'schwer' ? 60 : 65, stability: 50, satisfaction: 45, debt: 3 };
  }
  phase() { return D.PHASES[this.s.phaseIdx]; }
  phaseStart(i) { return (i >= D.PHASES.length ? 45 : D.PHASES[i].start) * 60 * this.scale; }

  /* ===================== Hilfsfunktionen ===================== */
  log(text) { this.s.log.push({ t: r1(this.s.elapsed), w: now(), text }); if (this.s.log.length > 300) this.s.log.shift(); }
  tick_(text, kind = 'info') { this.s.ticker.push({ id: this.id('n'), t: r1(this.s.elapsed), text, kind }); if (this.s.ticker.length > 60) this.s.ticker.shift(); this.dirty = true; }
  fx(type, to = 'all', text) { this.s.fx.push({ id: this.id('f'), type, to, text, w: now() }); if (this.s.fx.length > 40) this.s.fx.shift(); }
  playersArr() { return this.s.order.map(id => this.s.players[id]).filter(Boolean); }
  present() { return new Set(this.playersArr().map(p => p.ministry)); }
  byMinistry(m) { return this.playersArr().find(p => p.ministry === m); }
  resolveOwner(m) {
    const pres = this.present();
    if (pres.has(m)) return m;
    if (D.FALLBACK[m] && pres.has(D.FALLBACK[m])) return D.FALLBACK[m];
    if (pres.has('kanzler')) return 'kanzler';
    const first = this.playersArr()[0];
    return first ? first.ministry : m;
  }
  isActive(p) { return p.connected || (now() - (p.lastSeen || 0) < 20000); }

  /* ===================== Lobby ===================== */
  join(name) {
    name = String(name || '').trim().slice(0, 24);
    if (!name) return { error: 'Bitte gib einen Namen ein.' };
    if (this.s.status === 'ended') return { error: 'Das Spiel ist beendet.' };
    if (this.playersArr().length >= 15) return { error: 'Es sind bereits 15 Ministerien besetzt.' };
    const taken = this.present();
    const ministry = D.PRIORITY_ORDER.find(m => !taken.has(m));
    let pid; do { pid = String(1000 + Math.floor(Math.random() * 9000)); } while (this.playersArr().some(p => p.pid === pid));
    const id = this.id('p');
    const token = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    this.s.players[id] = { id, pid, token, name, ministry, points: 0, ap: 3, apTimer: 0, connected: false, lastSeen: now(), lastAction: this.s.elapsed, joinedAt: this.s.elapsed,
      task: null, queue: [], done: 0, correct: 0, streak: 0, bestStreak: 0, crisisCorrect: 0, approvalsCorrect: 0, msgsSent: 0, votesCast: 0, built: 0, builtAtSecret: 0,
      recentGens: [], help: false, abilityUsed: false, secret: null, feedback: null, intel: [], analysisTries: 0, lastMsgAt: 0, taskSince: this.s.elapsed };
    this.s.order.push(id);
    if (this.s.status !== 'lobby') {
      const np = this.s.players[id];
      np.intel = MIN_BY_ID[ministry].intel.slice(); np.lastAction = this.s.elapsed; np.taskSince = this.s.elapsed;
      if (this.s.phaseIdx >= 4) np.secret = TK.pick(D.SECRET_MISSIONS).key;
    }
    this.log(`${name} ist beigetreten (${MIN_BY_ID[ministry].title}).`);
    this.fx('join', 'display');
    this.dirty = true;
    return { token, pid, id };
  }
  rejoin(pid) {
    const p = this.playersArr().find(x => x.pid === String(pid).trim());
    if (!p) return { error: 'Diese Spiel-ID ist unbekannt.' };
    return { token: p.token, pid: p.pid, id: p.id };
  }
  playerByToken(token) { return this.playersArr().find(p => p.token === token); }

  /* ===================== Spielsteuerung ===================== */
  start() {
    if (this.s.status !== 'lobby') return { error: 'Spiel läuft bereits.' };
    if (this.playersArr().length < 1) return { error: 'Noch keine Spieler beigetreten.' };
    this.s.status = 'running';
    this.s.elapsed = 0; this.s.phaseIdx = 0;
    this.computeSim();
    this.tick_('Österreich, Jahr 2040: Die Bundesregierung tritt zu einer Krisensitzung zusammen.', 'alert');
    this.fx('start', 'all');
    this.fx('say', 'display', 'Österreich, Jahr 2040. Die Energieversorgung unseres Landes steht vor einer historischen Herausforderung. Der Energiebedarf steigt. Die fossile Abhängigkeit muss reduziert werden. Die Stromnetze sind teilweise überlastet. Die Energiewende ist nicht schnell genug vorangekommen. Die Bundesregierung muss handeln. Sie haben ' + Math.round(this.s.config.duration - 5 * this.scale) + ' Minuten, um Österreich auf einen nachhaltigen und sicheren Energiekurs zu bringen. Jeder von Ihnen übernimmt ein Ministerium. Ihre Entscheidungen beeinflussen das gesamte Land. Scheitert die Regierung, drohen Energiekrise, Blackouts und wirtschaftliche Schäden. Die Sitzung ist eröffnet.');
    // Startinformationen
    this.playersArr().forEach(p => { p.intel = MIN_BY_ID[p.ministry].intel.slice(); p.lastAction = 0; p.taskSince = 0; });
    this.log('Spiel gestartet.');
    this.dirty = true;
    return { ok: true };
  }
  pause() { if (this.s.status === 'running') { this.s.status = 'paused'; this.tick_('Die Sitzung ist unterbrochen.', 'info'); this.dirty = true; } return { ok: true }; }
  resume() { if (this.s.status === 'paused') { this.s.status = 'running'; this.tick_('Die Sitzung wird fortgesetzt.', 'info'); this.dirty = true; } return { ok: true }; }

  /* ===================== Haupttakt ===================== */
  tick(dt = 1) {
    if (this.s.status !== 'running') return;
    const s = this.s;
    s.elapsed += dt;
    // Phasen
    while (s.phaseIdx < D.PHASES.length - 1 && s.elapsed >= this.phaseStart(s.phaseIdx + 1)) { s.phaseIdx++; this.onPhase(D.PHASES[s.phaseIdx].id); }
    // Budgetperioden
    const N = clamp(s.config.periods | 0, 1, 4);
    for (let k = s.period; k < N; k++) {
      const at = (10 + 24 * k / N) * 60 * this.scale;
      if (s.elapsed >= at && s.period === k) { s.period = k + 1; s.country.budget += this.diff.tranche; this.tick_(`Neue Regierungsperiode ${s.period}: Das Parlament beschließt ein Budget von +${this.diff.tranche} Mrd €.`, 'good'); this.fx('news', 'all'); }
    }
    // geplante Ereignisse
    s.events.scheduled.forEach(ev => {
      if (ev.done) return;
      const def = D.EVENTS[ev.def];
      if (!ev.warned && def && def.warn && s.elapsed >= ev.at - 60) { ev.warned = true; this.warn(def); }
      if (s.elapsed >= ev.at) { ev.done = true; this.startEvent(ev.def); }
    });
    // Modifikatoren
    s.mods = s.mods.filter(m => m.until > s.elapsed);
    // Ereignisse
    s.events.active.slice().forEach(e => { if (s.elapsed >= e.end) this.endEvent(e.id, false); });
    // Simulation
    this.simStep(dt);
    // Bauprojekte
    Object.keys(s.projects).forEach(id => { const ps = s.projects[id]; if (ps.status === 'building' && s.elapsed >= ps.buildEnd) this.completeProject(id); if ((ps.status === 'rejected') && s.elapsed >= ps.cooldownUntil) ps.status = 'available'; });
    // Anträge mit Zeitüberschreitung
    Object.values(s.requests).forEach(r => { if (r.status !== 'pending') return; Object.keys(r.approvals).forEach(m => { const a = r.approvals[m]; if (a.status === 'pending' && s.elapsed - r.t > 120) { this.decide(r, m, this.correctDecision(r, m) ? 'ja' : 'nein', null); } }); });
    // Abstimmungen
    Object.values(s.votes).forEach(v => { if (v.status === 'open') { const voters = this.playersArr().filter(p => this.isActive(p)); const all = voters.length > 0 && voters.every(p => v.ballots[p.id] !== undefined); if (s.elapsed >= v.end || all) this.closeVote(v.id); } });
    // Aktionspunkte
    this.playersArr().forEach(p => { p.apTimer += dt; if (p.apTimer >= 45) { p.apTimer = 0; if (p.ap < 6) p.ap++; } });
    // Aktivitätsmanager
    this.activityManager();
    // Missionen
    this.checkMissions();
    // Verlauf
    if (Math.floor(s.elapsed) % 5 === 0) { const m = s.sim; s.history.push({ t: Math.floor(s.elapsed), d: r1(m.demand), p: r1(m.supply), r: r1(m.renewShare), c: r1(m.co2), st: r1(m.stability) }); if (s.history.length > 700) s.history.shift(); }
    // Finale: Rettungsprogramm
    if (s.final.rescue && s.final.status === 'locked' && s.final.rescue.progress >= s.final.rescue.required) { this.tick_('Das Rettungsprogramm war erfolgreich! Die finale Mission ist freigeschaltet.', 'good'); this.startFinal(); }
    this.dirty = true;
  }

  onPhase(id) {
    const s = this.s, sc = this.scale;
    // Noch nicht ausgelöste Ereignisse aus früheren Phasen verfallen (z. B. nach einem Phasensprung)
    s.events.scheduled.forEach(e => { if (!e.done && e.phase !== undefined && e.phase < s.phaseIdx) e.done = true; });
    const push = (at, def) => s.events.scheduled.push({ at, def, phase: s.phaseIdx });
    this.tick_(`Phase: ${this.phase().name}`, 'phase');
    this.fx('phase', 'all', this.phase().name);
    if (id === 'analyse') {
      this.fx('say', 'display', 'Phase zwei: Die Analyse. Jedes Ministerium erhält eine Analyseaufgabe. Richtige Ergebnisse schalten neue Projekte frei.');
      this.playersArr().forEach(p => this.pushTask(p, TK.ANALYSIS[p.ministry], { analysis: true }, true));
    } else if (id === 'runde1') {
      s.projectsOpen = true;
      this.tick_('Die Ministerien können jetzt Projekte beantragen. Achtet auf Budget, Netz und Umwelt!', 'good');
      this.fx('say', 'display', 'Erste Regierungsrunde. Die Ministerien können jetzt Projekte beantragen. Jedes Projekt braucht Zustimmung anderer Ministerien.');
      push(s.elapsed + 200 * sc, Math.random() < 0.5 ? 'industrie' : 'preise');
    } else if (id === 'krisen') {
      this.fx('say', 'display', 'Achtung. Phase vier: Die Kabinettskrisen. Unvorhersehbare Ereignisse stellen die Regierung auf die Probe.');
      const first = TK.pick(['dunkelflaute', 'leitung', 'kaelte']);
      const second = TK.pick(['preise', 'protest', 'cyber', 'hochwasser', 'hitze'].filter(x => !s.events.history.some(h => h.def === x)));
      push(s.elapsed + 70 * sc, first);
      push(s.elapsed + 290 * sc, second || 'cyber');
    } else if (id === 'runde2') {
      this.fx('say', 'display', 'Zweite Regierungsrunde. Die Regierung wird mit ihren Entscheidungen konfrontiert. Jedes Ministerium erhält eine geheime Zusatzmission.');
      const pool = TK.shuffle(D.SECRET_MISSIONS);
      this.playersArr().forEach((p, i) => { p.secret = pool[i % pool.length].key; p.builtAtSecret = p.built; p.intel.unshift('Neue geheime Mission erhalten – siehe Reiter „Mission“.'); });
      const built = Object.keys(s.projects).filter(k => s.projects[k].status === 'built');
      const hasWind = built.some(k => PROJ_BY_ID[k].map === 'wind');
      const used = s.events.history.map(h => h.def).concat(s.events.scheduled.filter(e => !e.done).map(e => e.def));
      const cand = (hasWind && !used.includes('protest')) ? 'protest' : TK.pick(['hitze', 'kaelte', 'hochwasser', 'cyber', 'dunkelflaute'].filter(x => !used.includes(x))) || 'hitze';
      push(s.elapsed + 220 * sc, cand);
    } else if (id === 'finalkrise') {
      s.events.scheduled.forEach(e => e.done = true);
      this.startEvent('final');
    } else if (id === 'finale') {
      this.evaluateFinal();
    }
  }

  /* ===================== Simulation ===================== */
  modsAgg() {
    const a = { solarF: 1, windF: 1, hydroF: 1, demandAdd: 0, demandRelief: 0, hydroBoost: 1, turbo: 1, fossilReserve: 0, budgetDrain: 0, satDrain: 0, accDrain: 0, stabDrain: 0 };
    this.s.mods.forEach(m => {
      if (m.solarF !== undefined) a.solarF *= m.solarF; if (m.windF !== undefined) a.windF *= m.windF; if (m.hydroF !== undefined) a.hydroF *= m.hydroF;
      a.demandAdd += m.demandAdd || 0; a.demandRelief += m.demandRelief || 0; if (m.hydroBoost) a.hydroBoost *= m.hydroBoost; if (m.turbo) a.turbo *= m.turbo;
      a.fossilReserve += m.fossilReserve || 0; a.budgetDrain += m.budgetDrain || 0; a.satDrain += m.satDrain || 0; a.accDrain += m.accDrain || 0; a.stabDrain += m.stabDrain || 0;
    });
    return a;
  }
  computeSim() {
    const s = this.s, c = s.country, m = this.modsAgg();
    const t = s.elapsed;
    const demand = Math.max(40, 95 + this.diff.growth * Math.min(1, t / this.T) + c.demandAdj + m.demandAdd - s.crisisLevel * 3 - (s.industryShift ? 5 : 0) - m.demandRelief);
    const solar = c.solarCap * (1 + c.solarF) * m.solarF, wind = c.windCap * m.windF, hydro = c.hydroCap * m.hydroF * m.hydroBoost, bio = c.bioCap;
    const R = solar + wind + hydro + bio;
    const power = c.power * m.turbo;
    const gap = demand - R;
    let storageOut = 0;
    if (s.storageMode === 'einspeisen' && gap > 0) storageOut = Math.min(power, gap, c.charge * STORAGE_TU);
    const h2out = clamp(gap - storageOut, 0, c.h2Cap);
    const fossilCap = c.fossilCap + m.fossilReserve;
    const mustRun = 0.25 * c.fossilCap;
    let fossilOut = clamp(gap - storageOut - h2out, Math.min(mustRun, fossilCap), fossilCap);
    // Laden: zuerst aus Überschuss, sonst aus freier Kraftwerksleistung (kostet CO₂)
    let chargeIn = 0, chargeFromFossil = 0;
    if (s.storageMode === 'laden') {
      const room = Math.max(0, (c.storageCap - c.charge) * STORAGE_TU / 0.85);
      const surplus0 = Math.max(0, R + h2out + fossilOut - demand);
      chargeIn = Math.min(power, room, surplus0 + Math.max(0, fossilCap - fossilOut));
      chargeFromFossil = Math.max(0, chargeIn - surplus0);
      fossilOut += chargeFromFossil;
    }
    const supply = R + storageOut + h2out + fossilOut;
    // Leitungen
    const lines = MAP.LINES.map(l => {
      const cap = l.cap + (c.lineCapAdd[l.id] || 0);
      const damaged = !!c.damaged[l.id];
      const anyDamaged = Object.keys(c.damaged).length;
      const load = l.base * (demand / 95) * (anyDamaged && !damaged ? 1.08 : 1) + (c.lineAdd[l.id] || 0);
      return { id: l.id, name: l.name, a: l.a, b: l.b, cap: r1(cap), load: damaged ? 0 : r1(load), damaged, over: !damaged && load > cap };
    });
    const overCount = lines.filter(l => l.over).length;
    const gridCapEff = c.gridCap - Object.keys(c.damaged).length * 8 - overCount;
    const delivered = Math.min(supply - chargeIn, gridCapEff);
    const deficitRaw = Math.max(0, demand - delivered);
    const imported = Math.min(5, deficitRaw);
    const deficit = deficitRaw - imported;
    const surplus = Math.max(0, supply - chargeIn - demand);
    const renewShare = (R + h2out) / Math.max(1, R + h2out + fossilOut) * 100;
    const co2 = fossilOut * 1.2 + Math.max(0, c.heat) + Math.max(0, c.traffic) + Math.max(0, c.industry);
    const reserve = R + fossilCap + c.h2Cap + power - demand;
    const security = clamp(50 + reserve * 3 + (c.stability - 50) * 0.5 - deficit * 6, 0, 100);
    s.sim = { demand: r1(demand), supply: r1(supply), delivered: r1(delivered), solar: r1(solar), wind: r1(wind), hydro: r1(hydro), bio: r1(bio), h2: r1(h2out), fossil: r1(fossilOut), fossilCap: r1(fossilCap),
      renewable: r1(R), storageOut: r1(storageOut), storagePower: r1(power), storageCap: r1(c.storageCap), charge: r1(c.charge), deficit: r1(deficit), surplus: r1(surplus), gridCap: r1(gridCapEff),
      renewShare: r1(renewShare), co2: r1(co2), stability: r1(c.stability), budget: r1(c.budget), invested: r1(c.invested), debt: r1(Math.max(0, -c.budget)), satisfaction: r1(c.satisfaction), acceptance: r1(c.acceptance),
      protests: c.protests, blackouts: c.blackouts, security: r1(security), imported: r1(imported), lines, overCount, heat: r1(c.heat), traffic: r1(c.traffic), industry: r1(c.industry),
      plantsActive: this.activePlants(), storageMode: s.storageMode, crisisLevel: s.crisisLevel, industryShift: s.industryShift, factors: { solar: r1(m.solarF * 100) / 100, wind: r1(m.windF * 100) / 100, hydro: r1(m.hydroF * m.hydroBoost * 100) / 100 }, costRate: r1((m.budgetDrain + (s.industryShift ? 0.01 : 0) + imported * 0.002) * 600) / 10, chargeIn: r1(chargeIn), chargeFromFossil: r1(chargeFromFossil), _surplus: surplus, _gap: gap, _power: power };
    return s.sim;
  }
  activePlants() { let n = MAP.PLANTS.length; Object.keys(this.s.projects).forEach(k => { if (this.s.projects[k].status === 'built' && ['solar', 'wind', 'hydro', 'storage'].includes(PROJ_BY_ID[k].map)) n++; if (this.s.projects[k].status === 'built' && PROJ_BY_ID[k].map === 'fossiloff') n--; }); return n; }

  simStep(dt) {
    const s = this.s, c = s.country;
    const m = this.modsAgg();
    const sim = this.computeSim();
    // Speicher
    if (sim.storageOut > 0) { c.charge = Math.max(0, c.charge - sim.storageOut * dt / STORAGE_TU); if (s.events.active.length) c.storageBridged += dt; }
    if (sim.chargeIn > 0) c.charge = Math.min(c.storageCap, c.charge + sim.chargeIn * 0.85 * dt / STORAGE_TU);
    c.charge = Math.min(c.charge, c.storageCap);
    // Stabilität
    let dS = 0;
    const target = Math.min(95, 70 + c.stabBonus);
    if (sim.deficit > 0.05) dS -= Math.min(2.5, 0.3 + sim.deficit * 0.15) * (1 - c.resilience * 0.15);
    else if (sim.imported > 0.05) dS -= 0.05 * sim.imported;
    else dS += (target - c.stability) * 0.02;
    dS -= sim.overCount * 0.12 + Object.keys(c.damaged).length * 0.25 + m.stabDrain;
    c.stability = clamp(c.stability + dS * dt, 0, 100);
    // Blackout
    if (c.stability < 15 && sim.deficit > 0 && s.elapsed - c.lastBlackout > 60) this.blackout();
    // Zufriedenheit & Akzeptanz
    let dSat = -Math.min(0.12, 0.01 * sim.deficit) - (c.budget < 0 ? Math.min(0.03, 0.002 * -c.budget) : 0) - 0.04 * s.crisisLevel - m.satDrain - 0.02 * Math.min(4, c.protests);
    if (sim.deficit === 0 && c.stability > 60) dSat += 0.012;
    c.satisfaction = clamp(c.satisfaction + dSat * dt, 0, 100);
    c.acceptance = clamp(c.acceptance - m.accDrain * dt, 0, 100);
    if (c.protests > 0 && c.acceptance > 55 && Math.floor(s.elapsed) % 90 === 0) c.protests--;
    // Budget
    c.budget -= (m.budgetDrain + (s.industryShift ? 0.01 : 0) + sim.imported * 0.002) * dt;
    if (s.country.blackoutUntil && s.elapsed > s.country.blackoutUntil) { c.blackoutRegion = null; c.blackoutUntil = 0; }
  }
  blackout() {
    const c = this.s.country;
    c.blackouts++; c.lastBlackout = this.s.elapsed;
    c.satisfaction = clamp(c.satisfaction - 8 * (1 - 0.3 * Math.min(2, c.resilience)), 0, 100);
    c.acceptance = clamp(c.acceptance - 3, 0, 100);
    c.stability = 40;
    c.blackoutRegion = TK.pick(['O', 'St', 'K', 'N', 'S', 'T', 'B']);
    c.blackoutUntil = this.s.elapsed + 25;
    this.tick_(`Blackout in ${MAP.STATES[c.blackoutRegion].name}! Strommangel und instabiles Netz haben zu einem regionalen Stromausfall geführt.`, 'alert');
    this.fx('blackout', 'all');
    this.fx('say', 'display', 'Achtung. Blackout in ' + MAP.STATES[c.blackoutRegion].name + '.');
  }

  /* ===================== Effekte ===================== */
  applyEffects(e, mult = 1) {
    const c = this.s.country;
    const add = (k, v) => { c[k] = (c[k] || 0) + v * mult; };
    if (e.solar) add('solarCap', e.solar); if (e.wind) add('windCap', e.wind); if (e.hydro) add('hydroCap', e.hydro); if (e.bio) add('bioCap', e.bio);
    if (e.fossil) c.fossilCap = Math.max(0, c.fossilCap + e.fossil * mult); if (e.h2) add('h2Cap', e.h2);
    if (e.storage) add('storageCap', e.storage); if (e.power) add('power', e.power); if (e.gridCap) add('gridCap', e.gridCap);
    if (e.lines) Object.keys(e.lines).forEach(l => { c.lineCapAdd[l] = (c.lineCapAdd[l] || 0) + e.lines[l] * mult; });
    if (e.stability) { c.stability = clamp(c.stability + e.stability, 0, 100); c.stabBonus += e.stability / 2; }
    if (e.demand) { c.demandAdj += e.demand; if (e.demand < 0) c.effSaved += -e.demand; }
    if (e.heat) add('heat', e.heat); if (e.traffic) add('traffic', e.traffic); if (e.industry) add('industry', e.industry);
    if (e.satisfaction) c.satisfaction = clamp(c.satisfaction + e.satisfaction, 0, 100);
    if (e.acceptance) c.acceptance = clamp(c.acceptance + e.acceptance, 0, 100);
    if (e.budget) c.budget += e.budget;
    if (e.protests) c.protests = Math.max(0, c.protests + e.protests);
    if (e.resilience) add('resilience', e.resilience); if (e.solarF) add('solarF', e.solarF);
    ['heat', 'traffic', 'industry'].forEach(k => { c[k] = Math.max(0, c[k]); });
  }
  addMod(m) { m.id = this.id('m'); this.s.mods.push(m); }

  /* ===================== Aufgaben ===================== */
  ctx(p, event) { return { state: this.s, sim: this.s.sim, player: p, event, goals: this.goals(), projects: D.PROJECTS.filter(x => this.s.projects[x.id].status !== 'built') }; }
  makeTask(p, gen, opt = {}) {
    const fn = TK.G[gen];
    if (!fn) return null;
    let t;
    try { t = fn(this.ctx(p, opt.event), opt); } catch (e) { console.error('Aufgabenfehler', gen, e); return null; }
    t = Object.assign({ points: 10, attempts: 1 }, t);
    t.id = this.id('t'); t.gen = gen; t.tries = 0; t.created = this.s.elapsed;
    if (opt.analysis) t.analysis = true;
    if (opt.crisis) { t.crisis = opt.crisis; t.mitigate = t.mitigate || 1; t.points = (t.points || 10) + 5; }
    else if (!opt.keepMitigate) delete t.mitigate;
    if (opt.rescue) t.rescue = true;
    return t;
  }
  pushTask(p, gen, opt, front) {
    const t = this.makeTask(p, gen, opt); if (!t) return;
    if (front) {
      if (p.task && !p.task.crisis && !p.task.analysis) { p.queue.unshift(p.task); }
      else if (p.task) { p.queue.unshift(t); return; }
      p.task = t; p.taskSince = this.s.elapsed;
    } else p.queue.push(t);
  }
  nextGen(p) {
    const pool = TK.POOLS[p.ministry] || TK.POOLS.kanzler;
    const cand = pool.filter(g => !p.recentGens.includes(g));
    return TK.pick(cand.length ? cand : pool);
  }
  activityManager() {
    const s = this.s;
    if (s.final.status === 'active' || s.final.status === 'solved') return;
    const crisis = s.events.active.find(e => e.kind !== 'final' || e.defId === 'final');
    this.playersArr().forEach(p => {
      if (p.task) return;
      if (p.queue.length) { p.task = p.queue.shift(); p.taskSince = s.elapsed; return; }
      let t = null;
      if (s.final.rescue && s.final.status === 'locked') t = this.makeTask(p, this.nextGen(p), { rescue: true });
      else if (crisis && Math.random() < 0.65) {
        const gen = TK.pick(TK.CRISIS_GENERIC.filter(g => !p.recentGens.includes(g)));
        t = this.makeTask(p, gen, { crisis: crisis.id, event: crisis });
      } else t = this.makeTask(p, this.nextGen(p));
      if (t) { p.task = t; p.taskSince = s.elapsed; p.recentGens.push(t.gen); if (p.recentGens.length > 4) p.recentGens.shift(); }
    });
  }
  evaluate(t, ans) {
    const sol = t.solution;
    try {
      switch (t.type) {
        case 'choice': return ans === sol;
        case 'number': { const v = parseFloat(String(ans).replace(/\s/g, '').replace(',', '.')); return isFinite(v) && Math.abs(v - sol) <= (t.tol || 0.01) + 1e-9; }
        case 'multi': {
          const a = Array.isArray(ans) ? ans.map(String) : [];
          if (sol && sol.kind === 'knapsack') { let c = 0, v = 0; a.forEach(id => { const it = sol.items.find(x => x.id === id); if (it) { c += it.cost; v += it.value; } }); return new Set(a).size === a.length && c <= sol.budget + 1e-9 && v === sol.best; }
          const A = new Set(a), S = new Set(sol); return A.size === S.size && [...S].every(x => A.has(x));
        }
        case 'order': return Array.isArray(ans) && ans.length === sol.length && ans.every((x, i) => x === sol[i]);
        case 'sort': return ans && typeof ans === 'object' && Object.keys(sol).every(k => ans[k] === sol[k]);
        case 'allocate': {
          if (!ans || typeof ans !== 'object') return false; let sum = 0;
          for (const sl of t.slots) { const v = Number(ans[sl.id]); if (!isFinite(v) || v < sl.min - 1e-9 || v > sl.max + 1e-9) return false; sum += v; }
          return Math.abs(sum - t.total) < 0.01;
        }
        case 'graph': {
          const sel = Array.isArray(ans) ? [...new Set(ans.map(String))] : []; let cost = 0;
          const parent = {}; t.graph.nodes.forEach(n => parent[n.id] = n.id); const f = x => parent[x] === x ? x : (parent[x] = f(parent[x]));
          for (const id of sel) { const e = t.graph.edges.find(x => x.id === id); if (!e || e.broken) return false; cost += e.cost; parent[f(e.a)] = f(e.b); }
          const roots = new Set(t.graph.nodes.map(n => f(n.id)));
          return roots.size === 1 && cost <= t.budget + 1e-9;
        }
      }
    } catch (e) { return false; }
    return false;
  }
  answer(p, taskId, ans) {
    const s = this.s;
    if (s.status !== 'running') return { error: 'Das Spiel ist pausiert.' };
    const t = p.task;
    if (!t || t.id !== taskId) return { error: 'Diese Aufgabe ist nicht mehr aktiv.' };
    const ok = this.evaluate(t, ans);
    t.tries++;
    p.lastAction = s.elapsed; p.help = false;
    if (!ok && t.tries < (t.attempts || 1)) { this.fx('wrong', p.id); return { retry: true, msg: 'Noch nicht richtig. Du hast noch einen Versuch.' }; }
    p.task = null; p.done++;
    const fb = { id: this.id('fb'), title: t.title, correct: ok, explain: t.explain, points: 0, extra: '' };
    if (ok) {
      p.correct++; p.streak++; p.bestStreak = Math.max(p.bestStreak, p.streak);
      p.points += t.points; fb.points = t.points;
      if (p.ap < 6) { p.ap++; fb.extra += '+1 Aktionspunkt. '; }
      if (t.unlock) { this.unlock(t.unlock, `Analyse von ${p.name}`); fb.extra += `Neues Projekt freigeschaltet: ${PROJ_BY_ID[t.unlock].name}. `; }
      if (t.analysis && !t.unlock) { this.analysisBonus(p); fb.extra += 'Analyse erfolgreich: Zusatzinformation erhalten. '; }
      if (t.crisis) this.crisisProgress(p, t);
      if (t.rescue && s.final.rescue) s.final.rescue.progress++;
      this.fx('correct', p.id);
    } else {
      p.streak = 0;
      this.fx('wrong', p.id);
      if (t.analysis) {
        p.analysisTries++;
        if (p.analysisTries < 2) { const nt = this.makeTask(p, t.gen, { analysis: true }); if (nt) { nt.title = 'Nachanalyse: ' + nt.title.replace('Analyse: ', ''); p.queue.unshift(nt); fb.extra += 'Du bekommst gleich eine zweite Chance für die Analyse.'; } }
        else if (t.unlock) { this.unlock(t.unlock, 'Verwaltung'); fb.extra += 'Die Verwaltung hat das Projekt trotzdem freigegeben.'; }
      }
    }
    p.feedback = fb;
    this.dirty = true;
    return { ok: true, correct: ok, feedback: fb };
  }
  analysisBonus(p) {
    const extra = { netz: 'Analyse: Die Engpässe Salzburgleitung, Koralm und Burgenland-Süd sind am kritischsten. Netzausbau-Projekte lösen sie.', finanzen: 'Analyse: Mit den Budgettranchen stehen insgesamt rund ' + Math.round(this.s.country.budget + this.diff.tranche * (this.s.config.periods - 1)) + ' Mrd € zur Verfügung – nicht genug für alles.',
      umwelt: 'Analyse: Gaskraftwerke verursachen den größten CO₂-Anteil im Stromsektor. Ihre Stilllegung ist nur mit genug Ersatz sicher.', krise: 'Analyse: Notfallstrategie – Speicher voll halten, Lastmanagement vorbereiten, kritische Infrastruktur zuerst.',
      kanzler: 'Analyse: Die größte Schwäche der Regierung ist jetzt bekannt. Lege einen passenden Regierungsschwerpunkt fest!', komm: 'Analyse: Eine Mehrheit unterstützt die Energiewende – solange die Regierung transparent informiert.',
      verkehr: 'Analyse: Elektromobilität spart Energie, erhöht aber den Strombedarf.', gebaeude: 'Analyse: Gebäude-Effizienz ist der günstigste Weg, Bedarf zu senken.', forschung: 'Analyse: Forschungsprojekte schalten Wasserstoff, Tandemzellen und neue Speicher frei.' };
    if (extra[p.ministry]) p.intel.unshift(extra[p.ministry]);
  }
  unlock(projId, by) {
    const ps = this.s.projects[projId]; if (!ps) return;
    if (ps.status === 'locked') { ps.status = 'available'; ps.unlockedBy = by; this.tick_(`Neues Projekt verfügbar: ${PROJ_BY_ID[projId].name}`, 'good'); }
  }

  /* ===================== Projekte & Anträge ===================== */
  submitProject(p, projId) {
    const s = this.s, pd = PROJ_BY_ID[projId], ps = s.projects[projId];
    if (s.status !== 'running') return { error: 'Das Spiel ist pausiert.' };
    if (!pd || !ps) return { error: 'Unbekanntes Projekt.' };
    if (this.resolveOwner(pd.owner) !== p.ministry) return { error: 'Dieses Projekt gehört nicht zu deinem Ministerium.' };
    if (!s.projectsOpen) return { error: 'Projekte können erst ab der ersten Regierungsrunde beantragt werden.' };
    if (ps.status !== 'available') return { error: 'Dieses Projekt kann gerade nicht beantragt werden.' };
    if (p.ap < 1) return { error: 'Keine Aktionspunkte. Löse Aufgaben, um Aktionspunkte zu bekommen.' };
    p.ap--; p.lastAction = s.elapsed;
    const pres = this.present();
    const needs = pd.needs.filter(m => pres.has(m) && m !== p.ministry);
    const r = { id: this.id('r'), project: projId, by: p.id, byMin: p.ministry, t: s.elapsed, approvals: {}, status: 'pending', notes: [] };
    needs.forEach(m => { r.approvals[m] = { status: 'pending' }; });
    pd.needs.filter(m => !needs.includes(m)).forEach(m => { r.notes.push(`${MIN_BY_ID[m].name}: automatisch geprüft`); });
    s.requests[r.id] = r;
    ps.status = 'requested'; ps.requestId = r.id;
    this.tick_(`${MIN_BY_ID[p.ministry].name} beantragt: ${pd.name}`, 'info');
    needs.forEach(m => { const ap = this.byMinistry(m); if (ap) this.fx('request', ap.id); });
    this.log(`${p.name} beantragt ${pd.name}.`);
    if (needs.length === 0) this.afterApprovals(r);
    this.dirty = true;
    return { ok: true };
  }
  correctDecision(r, m) {
    const pd = PROJ_BY_ID[r.project], sim = this.s.sim, c = this.s.country;
    if (m === 'finanzen') return c.budget >= pd.cost;
    if (m === 'umwelt') return !(pd.site && pd.site.flawed);
    if (m === 'netz') {
      if (pd.effects.fossil && pd.effects.fossil < 0) { const after = sim.renewable + (c.fossilCap + pd.effects.fossil) + c.h2Cap + (pd.effects.h2 || 0) + c.power; return after >= sim.demand + 4; }
      const ok = Object.keys(pd.lineAdd || {}).every(l => { const ln = sim.lines.find(x => x.id === l); const add = pd.lineAdd[l]; return add <= 0 || (ln && !ln.damaged && ln.load + add <= ln.cap); });
      return ok;
    }
    return true;
  }
  approvalInfo(r, m) {
    const pd = PROJ_BY_ID[r.project], sim = this.s.sim, c = this.s.country;
    const rows = [];
    if (m === 'finanzen') {
      rows.push(['Kosten', `${pd.cost.toLocaleString('de-AT')} Mrd €`], ['Aktuelles Budget', `${r1(c.budget).toLocaleString('de-AT')} Mrd €`]);
      const ee = (pd.effects.solar || 0) + (pd.effects.wind || 0) + (pd.effects.hydro || 0);
      if (ee && pd.cost) rows.push(['Leistung pro Mrd €', `${r1(ee / pd.cost)} EE`]);
      return { q: `${MIN_BY_ID[pd.owner].name} beantragt ${pd.cost.toLocaleString('de-AT')} Mrd € für „${pd.name}“. Genehmigen oder ablehnen?`, rows, hint: 'Genehmige nur, was das Budget hergibt. Ablehnen ist richtig, wenn das Geld nicht reicht.' };
    }
    if (m === 'netz') {
      if (pd.effects.fossil && pd.effects.fossil < 0) {
        rows.push(['Aktueller Bedarf', `${sim.demand} EE`], ['Erneuerbare jetzt', `${sim.renewable} EE`], ['Fossile Kapazität nachher', `${r1(c.fossilCap + pd.effects.fossil)} EE`], ['Speicherleistung', `${r1(c.power)} EE`]);
        return { q: `„${pd.name}“: Ist die Versorgung danach noch gesichert? (Erneuerbare + fossil + Speicher ≥ Bedarf + 4 EE Reserve)`, rows, hint: 'Ein Kraftwerk darf nur stillgelegt werden, wenn genug Ersatz vorhanden ist.' };
      }
      Object.keys(pd.lineAdd || {}).forEach(l => { const ln = sim.lines.find(x => x.id === l); if (ln) rows.push([ln.name, `Last ${ln.load} + Zusatz ${pd.lineAdd[l]} / Kapazität ${ln.cap}${ln.damaged ? ' (BESCHÄDIGT)' : ''}`]); });
      if (!rows.length) rows.push(['Netzanschluss', 'Verteilnetz – keine Hochspannungsleitung betroffen']);
      return { q: `„${pd.name}“ braucht einen Netzanschluss. Prüfe die Kapazität: passt die zusätzliche Last?`, rows, hint: 'Anschließen nur, wenn Last + Zusatz ≤ Kapazität. Sonst ablehnen – erst Netzausbau.' };
    }
    if (m === 'umwelt') {
      if (pd.site) rows.push(['Standort', pd.site.name], ['Angaben des Antragstellers', pd.site.info || '–']);
      else rows.push(['Standort', 'bestehende Trassen / Gebäude']);
      return { q: `Prüfe die Umweltverträglichkeit von „${pd.name}“. Ist der Standort ökologisch vertretbar?`, rows, hint: 'Vergleiche mit deinen geheimen Informationen über Schutzgebiete.' };
    }
    return { q: pd.name, rows };
  }
  approve(p, reqId, decision) {
    const r = this.s.requests[reqId];
    if (this.s.status !== 'running') return { error: 'Das Spiel ist pausiert.' };
    if (!r || r.status !== 'pending') return { error: 'Dieser Antrag ist nicht mehr offen.' };
    const a = r.approvals[p.ministry];
    if (!a || a.status !== 'pending') return { error: 'Du hast diesen Antrag bereits bearbeitet.' };
    if (!['ja', 'nein'].includes(decision)) return { error: 'Ungültige Entscheidung.' };
    if (p.ministry === 'finanzen' && decision === 'ja') { const pd = PROJ_BY_ID[r.project]; if (this.s.country.budget - pd.cost < -5) return { error: 'Schuldenbremse: Mehr als 5 Mrd € Schulden sind nicht erlaubt. Lehne ab oder schaffe zuerst Budget (z. B. EU-Fördermittel, Staatsanleihe).' }; }
    p.lastAction = this.s.elapsed;
    this.decide(r, p.ministry, decision, p);
    return { ok: true };
  }
  decide(r, m, decision, p) {
    const pd = PROJ_BY_ID[r.project];
    const correct = (decision === 'ja') === this.correctDecision(r, m);
    r.approvals[m] = { status: decision, by: p ? p.id : 'auto', correct, t: this.s.elapsed };
    if (p) { if (correct) { p.points += 5; p.approvalsCorrect++; this.fx('correct', p.id); } else this.fx('wrong', p.id); }
    if (!p) r.notes.push(`${MIN_BY_ID[m].name}: Frist abgelaufen – die Verwaltung hat entschieden.`);
    if (m === 'umwelt' && decision === 'ja' && pd.site && pd.site.flawed) r.flawedApproved = true;
    if (m === 'finanzen' && decision === 'ja' && pd.cost > 0 && !r.paid) { this.s.country.budget -= pd.cost; this.s.country.invested += pd.cost; r.paid = true; }
    if (decision === 'nein') {
      r.status = 'rejected';
      this.refund(r);
      const ps = this.s.projects[r.project];
      const owner = this.s.players[r.by]; if (owner && owner.ap < 6) owner.ap++;
      if (m === 'umwelt' && pd.site && pd.site.flawed) {
        ps.status = 'discarded';
        this.tick_(`Umweltprüfung: „${pd.name}“ abgelehnt – ${pd.site.reason}`, 'warn');
        if (ALT[r.project]) this.unlock(ALT[r.project], 'Umweltprüfung');
      } else {
        ps.status = 'rejected'; ps.cooldownUntil = this.s.elapsed + 40;
        ps.reason = m === 'finanzen' ? 'Budget reicht nicht' : m === 'netz' ? 'Netzkapazität reicht nicht – erst Netzausbau' : 'Umweltbedenken';
        this.tick_(`${MIN_BY_ID[m].name} lehnt „${pd.name}“ ab (${ps.reason}).`, 'warn');
      }
      if (owner) this.fx('rejected', owner.id);
      this.dirty = true; return;
    }
    if (Object.values(r.approvals).every(x => x.status === 'ja')) this.afterApprovals(r);
    this.dirty = true;
  }
  refund(r) { if (r.paid) { const pd = PROJ_BY_ID[r.project]; this.s.country.budget += pd.cost; this.s.country.invested -= pd.cost; r.paid = false; } }
  afterApprovals(r) {
    const pd = PROJ_BY_ID[r.project];
    r.status = 'approved';
    if (pd.big && !r.priority) this.startVote({ kind: 'project', ref: r.id, title: `Kabinettsbeschluss: ${pd.name}`, text: `${pd.desc} Kosten: ${pd.cost.toLocaleString('de-AT')} Mrd €.`, options: ['Dafür', 'Dagegen'] });
    else this.startBuild(r);
  }
  startBuild(r) {
    const s = this.s, pd = PROJ_BY_ID[r.project], ps = s.projects[r.project];
    if (!r.paid) { s.country.budget -= pd.cost; s.country.invested += pd.cost; r.paid = true; }
    let dur = pd.build * Math.max(0.5, this.scale);
    if (r.priority) dur *= 0.5;
    if (s.focus && s.focusUntil > s.elapsed && FOCUS[s.focus].includes(pd.cat)) dur *= 0.75;
    ps.status = 'building'; ps.buildStart = s.elapsed; ps.buildEnd = s.elapsed + dur; ps.flawed = !!r.flawedApproved; ps.by = r.by;
    r.status = 'building';
    this.tick_(`Baustart: ${pd.name}${pd.cost ? ` (−${pd.cost.toLocaleString('de-AT')} Mrd €)` : ''}`, 'info');
    this.fx('buildstart', 'display');
  }
  completeProject(id) {
    const s = this.s, pd = PROJ_BY_ID[id], ps = s.projects[id];
    ps.status = 'built'; ps.builtAt = s.elapsed;
    this.applyEffects(pd.effects);
    Object.keys(pd.lineAdd || {}).forEach(l => { s.country.lineAdd[l] = (s.country.lineAdd[l] || 0) + pd.lineAdd[l]; });
    const owner = s.players[ps.by]; if (owner) { owner.points += 15; owner.built++; }
    if (ps.flawed) {
      s.country.acceptance = clamp(s.country.acceptance - 8, 0, 100); s.country.protests++;
      s.country.satisfaction = clamp(s.country.satisfaction - 3, 0, 100);
      this.tick_(`Umweltskandal! „${pd.name}“ wurde in einem Schutzgebiet gebaut: ${pd.site.reason} Proteste!`, 'alert');
      this.fx('alert', 'all');
    } else this.tick_(`Fertiggestellt: ${pd.name}`, 'good');
    if (['erzeugung', 'netz'].includes(pd.cat) && ['wind', 'solar', 'grid'].includes(pd.map) && s.country.acceptance < 40 && Math.random() < 0.6) { s.country.protests++; this.tick_(`Bürgerproteste gegen „${pd.name}“ – die Akzeptanz ist zu niedrig.`, 'warn'); }
    // Forschung schaltet frei
    D.PROJECTS.filter(x => x.unlock === 'research:' + id).forEach(x => this.unlock(x.id, pd.name));
    this.fx('built', 'all');
    this.dirty = true;
  }

  /* ===================== Abstimmungen ===================== */
  startVote(v) {
    const id = this.id('v');
    const dur = 45;
    this.s.votes[id] = Object.assign({ id, status: 'open', start: this.s.elapsed, end: this.s.elapsed + dur, ballots: {} }, v);
    this.tick_(`Kabinettsabstimmung: ${v.title}`, 'vote');
    this.fx('vote', 'all');
    this.dirty = true;
    return id;
  }
  castVote(p, voteId, opt) {
    const v = this.s.votes[voteId];
    if (!v || v.status !== 'open') return { error: 'Diese Abstimmung ist geschlossen.' };
    if (v.ballots[p.id] !== undefined) return { error: 'Du hast bereits abgestimmt.' };
    const i = Number(opt); if (!(i >= 0 && i < v.options.length)) return { error: 'Ungültige Option.' };
    v.ballots[p.id] = i; p.votesCast++; p.points += 2; p.lastAction = this.s.elapsed;
    this.dirty = true;
    return { ok: true };
  }
  closeVote(id) {
    const v = this.s.votes[id]; if (!v || v.status !== 'open') return;
    const counts = v.options.map(() => 0); Object.values(v.ballots).forEach(i => counts[i]++);
    let win = 0; counts.forEach((c, i) => { if (c > counts[win]) win = i; });
    const tie = counts.filter(c => c === counts[win]).length > 1;
    if (tie) { const k = this.byMinistry('kanzler'); if (k && v.ballots[k.id] !== undefined && counts[v.ballots[k.id]] === counts[win]) win = v.ballots[k.id]; else if (v.kind === 'project') win = 1; }
    if (Object.keys(v.ballots).length === 0 && v.kind === 'project') win = 0; // keine Stimmen: Antrag gilt als angenommen
    v.status = 'closed'; v.result = win; v.counts = counts;
    this.tick_(`Ergebnis „${v.title}“: ${v.options[win]} (${counts.join(' : ')})`, 'vote');
    if (v.kind === 'project') {
      const r = this.s.requests[v.ref];
      if (win === 0) this.startBuild(r);
      else { r.status = 'rejected'; this.refund(r); const ps = this.s.projects[r.project]; ps.status = 'rejected'; ps.cooldownUntil = this.s.elapsed + 60; ps.reason = 'Kabinett hat dagegen gestimmt'; const o = this.s.players[r.by]; if (o && o.ap < 6) o.ap++; }
    } else if (v.kind === 'event') {
      const e = this.s.events.active.find(x => x.id === v.ref);
      const c = this.s.country;
      if (win === 0) { c.acceptance = clamp(c.acceptance + 6, 0, 100); c.protests = Math.max(0, c.protests - 1); if (e) e.progress += e.required * 0.4; this.tick_('Die Regierung setzt auf Dialog und Beteiligung – die Lage beruhigt sich.', 'good'); }
      else if (win === 1) { c.satisfaction = clamp(c.satisfaction - 2, 0, 100); c.windCap = Math.max(0, c.windCap - 3); if (e) e.progress += e.required * 0.25; this.tick_('Die Regierung stoppt Windprojekte – weniger Protest, aber weniger Windstrom.', 'warn'); }
      else { c.acceptance = clamp(c.acceptance - 8, 0, 100); c.protests += 2; this.tick_('Die Regierung ignoriert den Protest – die Proteste werden größer!', 'alert'); }
      if (e && e.progress >= e.required) this.endEvent(e.id, true);
    }
    this.dirty = true;
  }

  /* ===================== Ereignisse ===================== */
  warn(def) {
    (def.warn.to || []).forEach(m => { const p = this.byMinistry(m); if (p) { p.intel.unshift('⚠ ' + def.warn.text); this.fx('warn', p.id); this.sysMessage(p, def.warn.text); } });
  }
  sysMessage(p, text) { this.s.messages.push({ id: this.id('msg'), t: r1(this.s.elapsed), from: 'system', fromMin: 'system', to: p.ministry, text }); }
  startEvent(defId) {
    const s = this.s;
    const def = defId === 'final' ? D.FINAL_EVENT : defId === 'rescue' ? D.RESCUE_EVENT : D.EVENTS[defId];
    if (!def) return { error: 'Unbekanntes Ereignis' };
    const sev = this.diff.sev * (def.severity || 1);
    const dur = def.duration * Math.max(0.6, this.scale);
    const e = { id: this.id('e'), defId, name: def.name, text: def.text, kind: def.kind, start: s.elapsed, end: s.elapsed + dur, progress: 0, required: 3, sev, assigned: 0 };
    if (def.mods && def.mods.lineDamage) {
      const lines = s.sim.lines || [];
      const cand = lines.filter(l => l.over && !l.damaged).map(l => l.id);
      const lid = cand.length ? TK.pick(cand) : TK.pick(['L3', 'L5', 'L7', 'L8', 'L6']);
      s.country.damaged[lid] = true; e.line = lid; e.lineName = MAP.LINES.find(l => l.id === lid).name;
      e.text += ` Betroffen: ${e.lineName}.`;
    }
    if (def.mods) { const m = Object.assign({}, def.mods); delete m.lineDamage; delete m.protest; m.until = e.end; m.event = e.id; m.solarF = m.solarF; this.addMod(m); }
    if (def.mods && def.mods.protest) s.country.protests += def.mods.protest;
    if (def.permanent) this.applyEffects(def.permanent);
    s.events.active.push(e);
    s.events.history.push({ def: defId, name: def.name, start: s.elapsed });
    // Aufgaben verteilen
    let req = 0;
    this.playersArr().forEach(p => {
      const gen = def.tasks && def.tasks[p.ministry] ? def.tasks[p.ministry] : TK.pick(TK.CRISIS_GENERIC);
      const t = this.makeTask(p, gen, { crisis: e.id, event: e });
      if (!t) return;
      req += t.mitigate || 1;
      if (p.task && !p.task.crisis) p.queue.unshift(p.task);
      else if (p.task) p.queue.unshift(p.task);
      p.task = t; p.taskSince = s.elapsed;
    });
    e.required = Math.max(3, r1(req * (defId === 'final' ? 1.0 : 0.8)));
    if (defId === 'rescue') e.required = 999;
    if (def.vote) this.startVote({ kind: 'event', ref: e.id, title: def.vote.title, text: def.text, options: def.vote.options });
    this.tick_(`Krise: ${def.name}. ${def.text}`, 'alert');
    this.fx('crisis', 'all', def.name);
    this.fx('say', 'display', 'Achtung, Krisenmeldung. ' + def.name + '. ' + e.text);
    this.dirty = true;
    return { ok: true, id: e.id };
  }
  crisisProgress(p, t) {
    const e = this.s.events.active.find(x => x.id === t.crisis);
    p.crisisCorrect++;
    if (!e) return;
    e.progress = r1(e.progress + (t.mitigate || 1));
    if (t.effect === 'repair' && e.line) { delete this.s.country.damaged[e.line]; this.tick_(`${MIN_BY_ID[p.ministry].name}: ${e.lineName} wieder in Betrieb!`, 'good'); }
    if (t.effect === 'demandRelief') this.addMod({ demandRelief: 1.5, until: this.s.elapsed + 60 });
    if (t.effect === 'acceptance') this.s.country.acceptance = clamp(this.s.country.acceptance + 1.5, 0, 100);
    if (e.progress >= e.required) this.endEvent(e.id, true);
  }
  endEvent(id, success) {
    const s = this.s; const e = s.events.active.find(x => x.id === id); if (!e) return;
    s.events.active = s.events.active.filter(x => x.id !== id);
    s.mods = s.mods.filter(m => m.event !== id);
    if (e.line) delete s.country.damaged[e.line];
    const ratio = clamp(e.progress / e.required, 0, 1);
    const c = s.country;
    if (e.defId === 'final') {
      s.final.crisisScore = ratio;
      this.tick_(`Finale Krise beendet: ${Math.round(ratio * 100)} % bewältigt.`, ratio >= 0.5 ? 'good' : 'alert');
      if (ratio < 1) { c.stability = clamp(c.stability - 10 * (1 - ratio), 0, 100); c.satisfaction = clamp(c.satisfaction - 6 * (1 - ratio), 0, 100); }
    } else if (success || ratio >= 1) {
      c.stability = clamp(c.stability + 5, 0, 100); c.satisfaction = clamp(c.satisfaction + 3, 0, 100);
      this.tick_(`Krise „${e.name}“ erfolgreich bewältigt!`, 'good'); this.fx('success', 'all');
    } else {
      const dmg = (1 - ratio) * e.sev * (e.halved ? 0.5 : 1);
      c.stability = clamp(c.stability - 15 * dmg, 0, 100); c.satisfaction = clamp(c.satisfaction - 8 * dmg, 0, 100); c.budget -= 1 * dmg;
      this.tick_(`Krise „${e.name}“ nur zu ${Math.round(ratio * 100)} % bewältigt. Schäden: Stabilität, Zufriedenheit, Budget.`, 'alert');
    }
    const h = s.events.history.slice().reverse().find(x => x.def === e.defId); if (h) { h.ratio = ratio; h.end = s.elapsed; }
    // offene Krisenaufgaben auflösen
    this.playersArr().forEach(p => { p.queue = p.queue.filter(t => t.crisis !== id); if (p.task && p.task.crisis === id) { p.task = null; } });
    Object.values(s.votes).forEach(v => { if (v.kind === 'event' && v.ref === id && v.status === 'open') this.closeVote(v.id); });
    this.dirty = true;
  }

  /* ===================== Fähigkeiten & Pulte ===================== */
  ability(p, target) {
    const s = this.s, c = s.country;
    if (s.status !== 'running') return { error: 'Das Spiel ist pausiert.' };
    if (p.abilityUsed) return { error: 'Fähigkeit bereits eingesetzt.' };
    const ab = MIN_BY_ID[p.ministry].ability.id;
    const T = s.elapsed;
    let msg = '';
    switch (ab) {
      case 'prioritaet': {
        const r = Object.values(s.requests).find(x => x.project === target && ['pending', 'approved', 'building'].includes(x.status));
        if (!r) return { error: 'Wähle ein beantragtes Projekt.' };
        r.priority = true;
        const ps = s.projects[r.project];
        if (ps.status === 'building') ps.buildEnd = T + (ps.buildEnd - T) * 0.5;
        const v = Object.values(s.votes).find(x => x.kind === 'project' && x.ref === r.id && x.status === 'open');
        if (v) { v.status = 'closed'; v.result = 0; v.counts = [1, 0]; this.startBuild(r); }
        msg = `Regierungspriorität für „${PROJ_BY_ID[r.project].name}“`; break;
      }
      case 'dachoffensive': c.solarCap += 3; c.budget -= 1; c.invested += 1; msg = 'Dachoffensive: +3 EE Solar'; break;
      case 'repowering': { const add = Math.max(2, r1(c.windCap * 0.15)); c.windCap += add; msg = `Repowering: +${add} EE Wind`; break; }
      case 'spitzenlast': this.addMod({ hydroBoost: 1.25, until: T + 90 }); msg = 'Spitzenlastbetrieb der Wasserkraft (90 s)'; break;
      case 'turbo': this.addMod({ turbo: 2, until: T + 90 }); msg = 'Speicher auf Vollast (90 s)'; break;
      case 'notschaltung': c.damaged = {}; c.stability = clamp(c.stability + 10, 0, 100); msg = 'Notschaltung: alle Leitungen umgeschaltet'; break;
      case 'eufoerderung': c.budget += 4; msg = 'EU-Fördermittel: +4 Mrd €'; break;
      case 'klimarat': c.acceptance = clamp(c.acceptance + 6, 0, 100); c.satisfaction = clamp(c.satisfaction + 3, 0, 100); msg = 'Klimarat der Bürger einberufen'; break;
      case 'lastabwurf': this.addMod({ demandRelief: 6, until: T + 90 }); c.budget -= 0.5; msg = 'Industrieller Lastabwurf (90 s)'; break;
      case 'notfallplan': { const e = s.events.active[0]; if (!e) return { error: 'Nur während einer Krise einsetzbar.' }; e.progress = r1(e.progress + e.required * 0.25); e.halved = true; msg = 'Notfallplan aktiviert'; if (e.progress >= e.required && e.defId !== 'final') this.endEvent(e.id, true); break; }
      case 'abwaerme': c.heat = Math.max(0, c.heat - 3); msg = 'Abwärme-Offensive: Wärme-CO₂ −3'; break;
      case 'pressekonferenz': c.satisfaction = clamp(c.satisfaction + 6, 0, 100); c.acceptance = clamp(c.acceptance + 4, 0, 100); c.protests = Math.max(0, c.protests - 1); msg = 'Pressekonferenz der Regierung'; break;
      case 'smartcharging': this.addMod({ demandRelief: 4, until: T + 120 }); msg = 'Smart Charging aktiv (120 s)'; break;
      case 'sanierungsbonus': c.demandAdj -= 2; c.effSaved += 2; c.budget -= 1; c.invested += 1; msg = 'Sanierungsbonus: Bedarf −2 EE'; break;
      case 'durchbruch': D.PROJECTS.filter(x => x.owner === 'forschung' && s.projects[x.id].status !== 'built').forEach(x => { s.projects[x.id].status = 'built'; s.projects[x.id].builtAt = T; s.projects[x.id].by = p.id; this.applyEffects(x.effects); D.PROJECTS.filter(y => y.unlock === 'research:' + x.id).forEach(y => this.unlock(y.id, 'Forschungsdurchbruch')); }); msg = 'Forschungsdurchbruch: alle Technologien verfügbar'; break;
      default: return { error: 'Unbekannte Fähigkeit.' };
    }
    p.abilityUsed = true; p.lastAction = T; p.points += 5;
    this.tick_(`${MIN_BY_ID[p.ministry].name}: ${msg}`, 'good');
    this.fx('ability', 'all');
    this.dirty = true;
    return { ok: true };
  }
  control(p, kind, value) {
    const s = this.s;
    if (s.status !== 'running') return { error: 'Das Spiel ist pausiert.' };
    p.lastAction = s.elapsed;
    if (kind === 'storageMode' && p.ministry === this.resolveOwner('speicher')) {
      if (!['laden', 'reserve', 'einspeisen'].includes(value)) return { error: 'Ungültig' };
      if (s.storageMode !== value) { s.storageMode = value; this.tick_(`Speicherministerium: Speicher auf „${({ laden: 'Laden', reserve: 'Reserve halten', einspeisen: 'Einspeisen' })[value]}“ geschaltet.`, 'info'); }
    } else if (kind === 'crisisLevel' && p.ministry === this.resolveOwner('krise')) {
      const v = clamp(Number(value) | 0, 0, 3); if (s.crisisLevel !== v) { s.crisisLevel = v; this.tick_(v ? `Krisenministerium: Notfallstufe ${v} – Stromsparen angeordnet (−${v * 3} EE Bedarf).` : 'Krisenministerium: Notfallstufe aufgehoben.', v ? 'warn' : 'info'); }
    } else if (kind === 'industryShift' && p.ministry === this.resolveOwner('industrie')) {
      s.industryShift = !!value; this.tick_(value ? 'Industrie: Lastmanagement aktiv (−5 EE, kostet Produktion).' : 'Industrie: Lastmanagement beendet.', 'info');
    } else if (kind === 'focus' && p.ministry === 'kanzler') {
      if (!FOCUS[value]) return { error: 'Ungültig' };
      if (s.focusCooldown > s.elapsed) return { error: 'Der Schwerpunkt kann erst in ' + Math.ceil(s.focusCooldown - s.elapsed) + ' s wieder geändert werden.' };
      s.focus = value; s.focusUntil = s.elapsed + 300; s.focusCooldown = s.elapsed + 60;
      this.tick_(`Regierungsschwerpunkt: ${FOCUS_NAMES[value]} (Bau 25 % schneller)`, 'good');
    } else if (kind === 'campaign' && p.ministry === this.resolveOwner('komm')) {
      if (s.commCooldown > s.elapsed) return { error: 'Nächste Kampagne in ' + Math.ceil(s.commCooldown - s.elapsed) + ' s möglich.' };
      const c = s.country; c.budget -= 0.5; c.acceptance = clamp(c.acceptance + 3, 0, 100); c.satisfaction = clamp(c.satisfaction + 1, 0, 100); s.commCooldown = s.elapsed + 90;
      this.tick_('Kommunikationsministerium startet eine Informationskampagne.', 'info');
    } else return { error: 'Diese Steuerung gehört nicht zu deinem Ministerium.' };
    this.dirty = true;
    return { ok: true };
  }

  /* ===================== Nachrichten ===================== */
  message(p, to, text) {
    text = String(text || '').trim().slice(0, 220);
    if (!text) return { error: 'Leere Nachricht.' };
    if (now() - p.lastMsgAt < 2500) return { error: 'Bitte kurz warten.' };
    if (to !== 'all' && !MIN_BY_ID[to]) return { error: 'Unbekannter Empfänger.' };
    p.lastMsgAt = now(); p.msgsSent++; p.lastAction = this.s.elapsed;
    this.s.messages.push({ id: this.id('msg'), t: r1(this.s.elapsed), from: p.id, fromMin: p.ministry, fromName: p.name, to, text });
    if (this.s.messages.length > 400) this.s.messages.shift();
    if (to === 'all') this.fx('message', 'all'); else { const r = this.byMinistry(to); if (r) this.fx('message', r.id); }
    this.dirty = true;
    return { ok: true };
  }

  /* ===================== Missionen ===================== */
  missionState(key) {
    const s = this.s, c = s.country, sim = s.sim, built = id => s.projects[id] && s.projects[id].status === 'built';
    const builtList = Object.keys(s.projects).filter(built);
    switch (key) {
      case 'renew70': return { done: sim.renewShare >= 70, prog: `${sim.renewShare} % / 70 %` };
      case 'solar10': return { done: c.solarCap - START.solar >= 10, prog: `+${r1(c.solarCap - START.solar)} / +10 EE` };
      case 'wind10': return { done: c.windCap - START.wind >= 10, prog: `+${r1(c.windCap - START.wind)} / +10 EE` };
      case 'hydroClean': { const h = builtList.filter(k => PROJ_BY_ID[k].owner === 'wasser'); const bad = h.some(k => s.projects[k].flawed); return { done: h.length > 0 && !bad, prog: `${h.length} umgesetzt${bad ? ', Schutzgebiet verletzt!' : ''}` }; }
      case 'storage1': { const st = builtList.filter(k => PROJ_BY_ID[k].cat === 'speicher').length; return { done: st > 0 && c.storageBridged >= 10, prog: `${st} Speicher, ${Math.round(c.storageBridged)} s Krise überbrückt` }; }
      case 'grid2': { const n = ['L3', 'L8', 'L12'].filter(id => { const l = (sim.lines || []).find(x => x.id === id); return l && !l.over && !l.damaged; }).length; return { done: n >= 2, prog: `${n} / 2 Engpässe gelöst` }; }
      case 'fin8': return { done: c.invested >= 8 && c.budget >= 0, prog: `${r1(c.invested)} / 8 Mrd € investiert, Budget ${r1(c.budget)}` };
      case 'co2_65': return { done: sim.co2 <= 65, prog: `CO₂ ${sim.co2} / ≤ 65` };
      case 'industry': { const n = builtList.filter(k => PROJ_BY_ID[k].owner === 'industrie' && PROJ_BY_ID[k].cat === 'effizienz').length; return { done: n > 0 && c.blackouts === 0, prog: `${n} Effizienzprojekt(e), ${c.blackouts} Blackout(s)` }; }
      case 'stable60': return { done: sim.stability >= 60 && c.blackouts === 0, prog: `Stabilität ${Math.round(sim.stability)} %, ${c.blackouts} Blackout(s)` };
      case 'heat8': return { done: START.heat - c.heat >= 8, prog: `−${r1(START.heat - c.heat)} / −8` };
      case 'accept65': return { done: c.acceptance >= 65, prog: `${Math.round(c.acceptance)} % / 65 %` };
      case 'traffic6': return { done: START.traffic - c.traffic >= 6, prog: `−${r1(START.traffic - c.traffic)} / −6` };
      case 'eff4': return { done: c.effSaved >= 4, prog: `−${r1(c.effSaved)} / −4 EE` };
      case 'research2': { const n = builtList.filter(k => PROJ_BY_ID[k].owner === 'forschung').length; return { done: n >= 2, prog: `${n} / 2` }; }
    }
    return { done: false, prog: '' };
  }
  secretState(p) {
    switch (p.secret) {
      case 'approve3': return { done: p.approvalsCorrect >= 3, prog: `${p.approvalsCorrect} / 3` };
      case 'msg3': return { done: p.msgsSent >= 3, prog: `${p.msgsSent} / 3` };
      case 'streak4': return { done: p.bestStreak >= 4, prog: `beste Serie ${p.bestStreak} / 4` };
      case 'vote2': return { done: p.votesCast >= 2, prog: `${p.votesCast} / 2` };
      case 'build1': return { done: p.built - p.builtAtSecret >= 1, prog: `${p.built - p.builtAtSecret} / 1` };
      case 'crisis2': return { done: p.crisisCorrect >= 2, prog: `${p.crisisCorrect} / 2` };
    }
    return { done: false, prog: '' };
  }
  checkMissions() {
    if (this.s.phaseIdx < 4) return; // Missionspunkte erst ab der 2. Regierungsrunde
    this.playersArr().forEach(p => {
      const mk = D.MISSIONS[p.ministry].key;
      const ms = this.missionState(mk);
      if (ms.done && !p.missionDone) { p.missionDone = true; p.points += 30; this.tick_(`${MIN_BY_ID[p.ministry].name} hat sein Ministeriumsziel erreicht!`, 'good'); this.fx('mission', p.id); }
      if (p.secret) { const ss = this.secretState(p); if (ss.done && !p.secretDone) { p.secretDone = true; p.points += 20; this.fx('mission', p.id); } }
    });
  }

  /* ===================== Finale ===================== */
  goalList() { return this.goalListRaw().map(x => Object.assign(x, { value: deDec(x.value) })); }
  goalListRaw() {
    const g = this.goals(), sim = this.s.sim, c = this.s.country;
    return [
      { id: 'supply', label: 'Energieversorgung gesichert', ok: sim.deficit === 0 && sim.security >= 40, value: sim.deficit === 0 ? `kein Mangel, Sicherheit ${Math.round(sim.security)} %` : `Mangel ${sim.deficit} EE` },
      { id: 'renew', label: `Erneuerbare ausgebaut (≥ ${g.renew} %)`, ok: sim.renewShare >= g.renew, value: `${sim.renewShare} %` },
      { id: 'co2', label: `CO₂ reduziert (≤ ${g.co2})`, ok: sim.co2 <= g.co2, value: `${sim.co2}` },
      { id: 'grid', label: `Stromnetz stabil (≥ ${g.stability} %)`, ok: sim.stability >= g.stability, value: `${Math.round(sim.stability)} %` },
      { id: 'budget', label: `Budget eingehalten (Schulden ≤ ${g.debt} Mrd €)`, ok: c.budget >= -g.debt, value: `${r1(c.budget)} Mrd €` },
      { id: 'people', label: `Bevölkerung zufrieden (≥ ${g.satisfaction} %)`, ok: sim.satisfaction >= g.satisfaction, value: `${Math.round(sim.satisfaction)} %` }
    ];
  }
  evaluateFinal() {
    const s = this.s;
    s.events.active.slice().forEach(e => this.endEvent(e.id, false));
    const goals = this.goalList();
    const met = goals.filter(g => g.ok).length;
    s.final.goals = goals; s.final.met = met; s.final.need = this.diff.need;
    const ok = met >= this.diff.need && s.final.crisisScore >= 0.5;
    s.final.minOk = ok;
    this.fx('say', 'display', `Regierungsbericht. ${met} von ${goals.length} Regierungszielen wurden erreicht. Die finale Krise wurde zu ${Math.round(s.final.crisisScore * 100)} Prozent bewältigt.`);
    if (ok) { this.tick_(`Regierungsbericht: ${met} von 6 Zielen erreicht – die finale Mission ist freigeschaltet!`, 'good'); this.startFinal(); }
    else {
      const required = Math.max(6, Math.round(this.playersArr().length * 1.2));
      s.final.rescue = { progress: 0, required };
      this.tick_(`Regierungsbericht: nur ${met}/6 Ziele erreicht. Rettungsprogramm: Löst gemeinsam ${required} Aufgaben, um die finale Mission freizuschalten!`, 'alert');
      this.fx('crisis', 'all', 'Rettungsprogramm');
      this.playersArr().forEach(p => { if (p.task) p.task = null; p.queue = []; });
    }
    this.dirty = true;
  }
  startFinal() {
    const s = this.s;
    if (s.final.status !== 'locked') return { error: 'Finale läuft bereits.' };
    if (!s.final.goals) { s.final.goals = this.goalList(); s.final.met = s.final.goals.filter(g => g.ok).length; }
    const code = String(s.config.code || '47215').replace(/\D/g, '').slice(0, 5);
    const digits = code.split('').map(Number);
    const stations = TK.finalStations(digits, s.sim);
    const players = this.playersArr().slice().sort((a, b) => D.PRIORITY_ORDER.indexOf(a.ministry) - D.PRIORITY_ORDER.indexOf(b.ministry));
    stations.forEach(st => { st.members = []; st.solved = false; st.lockUntil = 0; st.attempts = 0; st.digit = null; });
    players.forEach((p, i) => stations[i % stations.length].members.push(p.id));
    stations.forEach(st => {
      st.piecesFor = {};
      const n = st.members.length;
      st.members.forEach((pid, k) => { st.piecesFor[pid] = []; });
      st.pieces.forEach((pc, j) => { if (n) st.piecesFor[st.members[j % n]].push(pc); });
      st.members.forEach((pid, k) => { if (!st.piecesFor[pid].length) st.piecesFor[pid].push(st.pieces[k % st.pieces.length]); });
    });
    s.final.stations = stations; s.final.status = 'active'; s.final.start = s.elapsed;
    this.playersArr().forEach(p => { p.task = null; p.queue = []; });
    s.events.active.slice().forEach(e => this.endEvent(e.id, false));
    this.tick_('Finale Mission: Jede Station berechnet eine Ziffer des Escape-Codes. Die Informationen sind auf eure Laptops verteilt – sprecht euch ab!', 'phase');
    this.fx('final', 'all');
    this.fx('say', 'display', 'Die finale Mission ist freigeschaltet. Jede Station berechnet eine Ziffer des Escape-Codes. Die Informationen sind auf eure Laptops verteilt. Nur gemeinsam findet ihr die Lösung.');
    this.dirty = true;
    return { ok: true };
  }
  finalAnswer(p, stationId, value) {
    const s = this.s, st = s.final.stations.find(x => x.id === stationId);
    if (s.final.status !== 'active') return { error: 'Die finale Mission ist nicht aktiv.' };
    if (!st || !st.members.includes(p.id)) return { error: 'Du gehörst nicht zu dieser Station.' };
    if (st.solved) return { error: 'Bereits gelöst.' };
    if (st.lockUntil > s.elapsed) return { error: `Sperre nach falscher Eingabe: noch ${Math.ceil(st.lockUntil - s.elapsed)} s.` };
    const v = parseFloat(String(value).replace(/\s/g, '').replace(',', '.'));
    st.attempts++; p.lastAction = s.elapsed;
    if (isFinite(v) && Math.abs(v - st.answer) < 0.01) {
      st.solved = true; st.digit = st.answer % 10; st.solvedBy = p.id;
      st.members.forEach(id => { const m = s.players[id]; if (m) m.points += 25; });
      this.tick_(`${st.title} gelöst! Ziffer ${s.final.stations.indexOf(st) + 1} des Codes ist ${st.digit}.`, 'good');
      this.fx('digit', 'all');
      if (s.final.stations.every(x => x.solved)) this.finishGame();
      this.dirty = true;
      return { ok: true, correct: true };
    }
    st.lockUntil = s.elapsed + 15;
    this.fx('wrong', p.id);
    this.dirty = true;
    return { ok: true, correct: false, msg: 'Falsch! Die Station ist 15 Sekunden gesperrt. Prüft eure Informationen gemeinsam.' };
  }
  revealDigit(i) { const st = this.s.final.stations[i]; if (!st || st.solved) return { error: 'Nicht möglich' }; st.solved = true; st.digit = st.answer % 10; st.solvedBy = 'leitung'; this.tick_(`Die Spielleitung deckt Ziffer ${i + 1} auf.`, 'info'); if (this.s.final.stations.every(x => x.solved)) this.finishGame(); this.dirty = true; return { ok: true }; }
  finishGame() {
    const s = this.s;
    s.final.status = 'solved'; s.final.codeRevealed = true; s.final.solvedAt = s.elapsed;
    const code = s.final.stations.map(x => x.digit).join('');
    s.final.code = code;
    s.results = this.results();
    this.tick_(`Mission erfüllt! Der Escape-Code lautet ${code.split('').join(' ')}.`, 'good');
    this.fx('victory', 'all');
    this.fx('say', 'display', 'Mission erfüllt. Österreich hat die Energiewende gemeistert. Der Escape-Code lautet ' + code.split('').join(', ') + '.');
    this.dirty = true;
  }
  results() {
    const s = this.s, sim = s.sim;
    const goals = this.goalList();
    const built = Object.keys(s.projects).filter(k => s.projects[k].status === 'built').map(k => PROJ_BY_ID[k].name);
    const ministries = this.playersArr().map(p => ({ name: p.name, ministry: MIN_BY_ID[p.ministry].name, points: p.points, mission: this.missionState(D.MISSIONS[p.ministry].key).done, secret: p.secret ? this.secretState(p).done : null, tasks: p.correct + '/' + p.done }));
    return { goals, built, ministries, sim: { renewShare: sim.renewShare, co2: sim.co2, stability: sim.stability, budget: sim.budget, satisfaction: sim.satisfaction, blackouts: s.country.blackouts, invested: s.country.invested }, events: s.events.history, time: s.elapsed };
  }

  /* ===================== Admin ===================== */
  admin(a) {
    const s = this.s, c = s.country;
    switch (a.type) {
      case 'config': {
        const cfg = s.config;
        if (s.status === 'lobby') {
          if (a.players) cfg.players = clamp(a.players | 0, 1, 15);
          if (a.duration) cfg.duration = clamp(Number(a.duration), 10, 120);
          if (a.difficulty && D.DIFFICULTY[a.difficulty]) { cfg.difficulty = a.difficulty; c.budget = this.diff.budget; }
          if (a.periods) cfg.periods = clamp(a.periods | 0, 1, 4);
        }
        if (a.code !== undefined) { const code = String(a.code).replace(/\D/g, ''); if (code.length < 4 || code.length > 5) return { error: 'Der Code muss 4 oder 5 Ziffern haben.' }; if (s.final.status !== 'locked') return { error: 'Das Finale läuft bereits.' }; cfg.code = code; }
        if (a.ttsOn !== undefined) cfg.ttsOn = !!a.ttsOn;
        this.dirty = true; return { ok: true };
      }
      case 'ping': return { ok: true };
      case 'start': return this.start();
      case 'pause': return this.pause();
      case 'resume': return this.resume();
      case 'time': { s.elapsed = Math.max(0, s.elapsed + Number(a.delta || 0)); while (s.phaseIdx < D.PHASES.length - 1 && s.elapsed >= this.phaseStart(s.phaseIdx + 1)) { s.phaseIdx++; this.onPhase(D.PHASES[s.phaseIdx].id); } this.dirty = true; return { ok: true }; }
      case 'phase': { const i = clamp(a.index | 0, 0, D.PHASES.length - 1); if (i <= s.phaseIdx) return { error: 'Nur vorwärts springen möglich.' }; s.elapsed = this.phaseStart(i); while (s.phaseIdx < i) { s.phaseIdx++; this.onPhase(D.PHASES[s.phaseIdx].id); } this.dirty = true; return { ok: true }; }
      case 'event': return this.startEvent(a.id);
      case 'endEvent': { const e = s.events.active[0]; if (!e) return { error: 'Keine aktive Krise.' }; this.endEvent(e.id, !!a.success); return { ok: true }; }
      case 'skipScheduled': { const ev = s.events.scheduled.find(x => !x.done); if (!ev) return { error: 'Kein geplantes Ereignis.' }; ev.done = true; this.dirty = true; return { ok: true }; }
      case 'hint': { const text = String(a.text || '').slice(0, 300); if (!text) return { error: 'Leerer Hinweis' }; s.messages.push({ id: this.id('msg'), t: r1(s.elapsed), from: 'leitung', fromMin: 'leitung', to: a.to || 'all', text }); if (a.to === 'all' || !a.to) { this.tick_('Hinweis der Spielleitung: ' + text, 'info'); this.fx('message', 'all'); } else { const p = this.byMinistry(a.to); if (p) { this.fx('message', p.id); p.help = false; } } this.dirty = true; return { ok: true }; }
      case 'budget': c.budget += Number(a.delta || 0); this.dirty = true; return { ok: true };
      case 'demand': c.demandAdj += Number(a.delta || 0); this.dirty = true; return { ok: true };
      case 'ap': { const p = s.players[a.id]; if (!p) return { error: 'Spieler?' }; p.ap = Math.min(6, p.ap + 2); this.dirty = true; return { ok: true }; }
      case 'resetPlayer': { const p = s.players[a.id]; if (!p) return { error: 'Spieler?' }; p.task = null; p.queue = []; p.help = false; p.feedback = null; this.dirty = true; return { ok: true }; }
      case 'removePlayer': { if (s.status !== 'lobby') return { error: 'Nur in der Lobby möglich.' }; delete s.players[a.id]; s.order = s.order.filter(x => x !== a.id); this.dirty = true; return { ok: true }; }
      case 'assign': {
        const p = s.players[a.id]; if (!p || !MIN_BY_ID[a.ministry]) return { error: 'Ungültig' };
        if (s.status !== 'lobby') return { error: 'Nur in der Lobby möglich.' };
        const other = this.byMinistry(a.ministry); if (other) other.ministry = p.ministry; p.ministry = a.ministry; this.dirty = true; return { ok: true };
      }
      case 'unlock': { if (!PROJ_BY_ID[a.id]) return { error: 'Projekt?' }; const ps = s.projects[a.id]; if (['locked', 'rejected', 'discarded'].includes(ps.status)) ps.status = 'available'; this.dirty = true; return { ok: true }; }
      case 'openProjects': s.projectsOpen = true; this.tick_('Die Spielleitung hat die Projektanträge freigegeben.', 'info'); this.dirty = true; return { ok: true };
      case 'forceApprove': { const r = s.requests[a.id]; if (!r || r.status !== 'pending') return { error: 'Antrag?' }; Object.keys(r.approvals).forEach(m => { if (r.approvals[m].status === 'pending') r.approvals[m] = { status: 'ja', by: 'leitung', correct: true }; }); this.afterApprovals(r); this.dirty = true; return { ok: true }; }
      case 'closeVote': this.closeVote(a.id); return { ok: true };
      case 'startFinal': if (s.status === 'lobby') return { error: 'Spiel läuft nicht.' }; return this.startFinal();
      case 'reveal': return this.revealDigit(a.index | 0);
      case 'rescueBoost': if (s.final.rescue) { s.final.rescue.progress = s.final.rescue.required; this.dirty = true; } return { ok: true };
    }
    return { error: 'Unbekannte Aktion' };
  }

  /* ===================== Ansichten ===================== */
  timer() {
    const s = this.s;
    const next = this.phaseStart(s.phaseIdx + 1);
    return { elapsed: r1(s.elapsed), total: this.T, remaining: r1(this.T - s.elapsed), phaseIdx: s.phaseIdx, phase: this.phase().name, phaseId: this.phase().id, phaseRemaining: r1(Math.max(0, next - s.elapsed)), phases: D.PHASES.map((p, i) => ({ id: p.id, name: p.name, start: this.phaseStart(i) })), status: s.status, period: s.period, periods: s.config.periods, year: 2040 };
  }
  playerTimer() { const t = this.timer(); delete t.phases; return t; }
  playerSim() { const m = this.s.sim; const o = {}; ['demand', 'supply', 'deficit', 'imported', 'surplus', 'solar', 'wind', 'hydro', 'fossil', 'fossilCap', 'renewable', 'budget', 'renewShare', 'co2', 'stability', 'charge', 'storageCap', 'satisfaction', 'acceptance', 'protests', 'blackouts'].forEach(k => o[k] = m[k]); return o; }
  publicSim() { const m = Object.assign({}, this.s.sim); delete m._surplus; delete m._gap; delete m._power; return m; }
  eventView(e) { return { id: e.id, defId: e.defId, name: e.name, text: e.text, kind: e.kind, remaining: r1(e.end - this.s.elapsed), duration: r1(e.end - e.start), progress: e.progress, required: e.required, pct: Math.min(100, Math.round(e.progress / e.required * 100)), line: e.line }; }
  voteView(v, pid) { return { id: v.id, title: v.title, text: v.text, options: v.options, status: v.status, remaining: r1(v.end - this.s.elapsed), count: Object.keys(v.ballots).length, voters: this.playersArr().filter(p => this.isActive(p)).length, mine: pid ? v.ballots[pid] : undefined, counts: v.status === 'closed' ? v.counts : null, result: v.result, tally: v.options.map((o, i) => Object.values(v.ballots).filter(b => b === i).length) }; }
  mapProjects() {
    return Object.keys(this.s.projects).filter(k => ['building', 'built'].includes(this.s.projects[k].status)).map(k => { const pd = PROJ_BY_ID[k], ps = this.s.projects[k]; return { id: k, name: pd.name, type: pd.map, ll: pd.site && pd.site.ll, lines: pd.effects.lines ? Object.keys(pd.effects.lines) : [], status: ps.status, pct: ps.status === 'building' ? Math.round((this.s.elapsed - ps.buildStart) / Math.max(1, ps.buildEnd - ps.buildStart) * 100) : 100, flawed: ps.flawed, owner: pd.owner }; });
  }
  sanitizeTask(t) {
    if (!t) return null;
    const o = Object.assign({}, t);
    delete o.solution; delete o.tol; delete o.explain; delete o.unlock; delete o.effect;
    o.crisis = !!t.crisis; o.attemptsLeft = (t.attempts || 1) - t.tries;
    if (o.graph) o.graph = { nodes: t.graph.nodes, edges: t.graph.edges.map(e => ({ id: e.id, a: e.a, b: e.b, cost: e.cost, broken: !!e.broken, label: e.label })) };
    if (o.items) o.items = o.items.map(i => ({ id: i.id, label: i.label, line: i.line }));
    return o;
  }
  projectView(id, pid) {
    const pd = PROJ_BY_ID[id], ps = this.s.projects[id];
    const r = ps.requestId ? this.s.requests[ps.requestId] : null;
    const v = r ? Object.values(this.s.votes).find(x => x.kind === 'project' && x.ref === r.id && x.status === 'open') : null;
    let status = ps.status;
    if (status === 'requested' && r && r.status === 'approved' && v) status = 'vote';
    const lockReason = ps.status === 'locked' ? (pd.unlock === 'analysis' ? 'Wird durch eine erfolgreiche Analyse freigeschaltet' : pd.unlock.startsWith('research:') ? `Benötigt Forschung: ${PROJ_BY_ID[pd.unlock.split(':')[1]].name}` : pd.unlock === 'alt' ? 'Alternative – wird nach einer Umweltprüfung frei' : '') : '';
    return { id, name: pd.name, desc: pd.desc, cost: pd.cost, cat: pd.cat, map: pd.map, effects: pd.effects, lineAdd: pd.lineAdd, needs: pd.needs, big: pd.big, site: pd.site ? { name: pd.site.name, info: pd.site.info } : null,
      status, lockReason, reason: ps.reason, cooldown: ps.status === 'rejected' ? Math.ceil((ps.cooldownUntil - this.s.elapsed) / 10) * 10 : 0,
      approvals: r && r.status !== 'rejected' ? Object.keys(r.approvals).map(m => ({ m, name: MIN_BY_ID[m].name, status: r.approvals[m].status })) : [], notes: r ? r.notes : [],
      build: ps.status === 'building' ? Math.round((this.s.elapsed - ps.buildStart) / Math.max(1, ps.buildEnd - ps.buildStart) * 10) * 10 : null, requestId: ps.requestId };
  }
  playerView(p) {
    const s = this.s, min = MIN_BY_ID[p.ministry];
    const mine = D.PROJECTS.filter(x => this.resolveOwner(x.owner) === p.ministry).map(x => this.projectView(x.id, p.id));
    const inbox = Object.values(s.requests).filter(r => r.status === 'pending' && r.approvals[p.ministry] && r.approvals[p.ministry].status === 'pending').map(r => { const pd = PROJ_BY_ID[r.project]; return Object.assign({ id: r.id, project: pd.name, from: MIN_BY_ID[r.byMin].name, fromMin: r.byMin, cost: pd.cost }, this.approvalInfo(r, p.ministry)); });
    const votes = Object.values(s.votes).filter(v => v.status === 'open' || (s.elapsed - v.end < 8)).map(v => this.voteView(v, p.id));
    const msgs = s.messages.filter(m => m.to === 'all' || m.to === p.ministry || m.from === p.id).slice(-40).map(m => ({ id: m.id, t: m.t, from: m.from === 'leitung' ? 'Spielleitung' : m.from === 'system' ? 'System' : (MIN_BY_ID[m.fromMin] ? MIN_BY_ID[m.fromMin].name : '?'), fromName: m.fromName, fromMin: m.fromMin, to: m.to === 'all' ? 'Alle' : (MIN_BY_ID[m.to] ? MIN_BY_ID[m.to].name : m.to), mine: m.from === p.id, text: m.text }));
    const ms = this.missionState(D.MISSIONS[p.ministry].key);
    const sec = p.secret ? Object.assign({ text: D.SECRET_MISSIONS.find(x => x.key === p.secret).text }, this.secretState(p)) : null;
    let final = null;
    if (s.final.status !== 'locked' || s.final.rescue) {
      const st = s.final.stations.find(x => x.members.includes(p.id));
      final = { status: s.final.status, rescue: s.final.rescue, goals: s.final.goals, met: s.final.met, need: s.final.need,
        digits: s.final.stations.map(x => x.solved ? x.digit : null), code: s.final.codeRevealed ? s.final.code : null,
        station: st ? { id: st.id, title: st.title, theme: st.theme, question: st.question, unit: st.unit, pieces: st.piecesFor[p.id] || [], members: st.members.map(id => ({ name: s.players[id].name, ministry: MIN_BY_ID[s.players[id].ministry].name })), solved: st.solved, digit: st.digit, lock: r1(Math.max(0, st.lockUntil - s.elapsed)), index: s.final.stations.indexOf(st) } : null };
    }
    const controls = {};
    if (p.ministry === this.resolveOwner('speicher')) controls.storage = { mode: s.storageMode, charge: s.sim.charge, cap: s.sim.storageCap, power: s.sim.storagePower, out: s.sim.storageOut };
    if (p.ministry === this.resolveOwner('krise')) controls.crisis = { level: s.crisisLevel };
    if (p.ministry === this.resolveOwner('industrie')) controls.industry = { on: s.industryShift };
    if (p.ministry === 'kanzler') controls.focus = { value: s.focus && s.focusUntil > s.elapsed ? s.focus : null, names: FOCUS_NAMES, cooldown: r1(Math.max(0, s.focusCooldown - s.elapsed)), requests: Object.values(s.requests).filter(r => ['pending', 'approved', 'building'].includes(r.status) && !r.priority).map(r => ({ project: r.project, name: PROJ_BY_ID[r.project].name, status: r.status })) };
    if (p.ministry === this.resolveOwner('komm')) controls.campaign = { cooldown: r1(Math.max(0, s.commCooldown - s.elapsed)) };
    if (p.ministry === this.resolveOwner('netz') || p.ministry === 'netz') controls.grid = { lines: s.sim.lines };
    if (p.ministry === 'finanzen') controls.finance = { budget: s.sim.budget, invested: s.sim.invested, pending: Object.values(s.requests).filter(r => r.status === 'pending' || r.status === 'approved').reduce((a, r) => a + PROJ_BY_ID[r.project].cost, 0) };
    return {
      role: 'player', now: now(),
      you: { id: p.id, pid: p.pid, name: p.name, ministry: p.ministry, points: p.points, ap: p.ap, apIn: r1(45 - p.apTimer), done: p.done, correct: p.correct, streak: p.streak, abilityUsed: p.abilityUsed, help: p.help },
      ministry: { id: min.id, name: min.name, title: min.title, color: min.color, icon: min.icon, desc: min.desc, ability: min.ability },
      covers: D.PRIORITY_ORDER.filter(m => m !== p.ministry && this.resolveOwner(m) === p.ministry && !this.present().has(m)).map(m => MIN_BY_ID[m].name),
      timer: this.playerTimer(), sim: this.playerSim(), goals: this.goals(), projectsOpen: s.projectsOpen,
      task: this.sanitizeTask(p.task), feedback: p.feedback, queue: p.queue.length,
      projects: mine, inbox, votes, messages: msgs, intel: p.intel.slice(0, 12),
      mission: Object.assign({ text: D.MISSIONS[p.ministry].text }, ms, { prog: deDec(ms.prog), awarded: !!p.missionDone }), secret: sec ? Object.assign(sec, { prog: deDec(sec.prog), awarded: !!p.secretDone }) : null,
      events: s.events.active.map(e => this.eventView(e)), ticker: s.ticker.slice(-8), controls, final,
      directory: this.playersArr().map(x => ({ ministry: x.ministry, name: MIN_BY_ID[x.ministry].name, player: x.name, color: MIN_BY_ID[x.ministry].color })),
      fx: s.fx.filter(f => f.to === 'all' || f.to === p.id).slice(-8), config: { ttsOn: s.config.ttsOn }
    };
  }
  displayView() {
    const s = this.s;
    return {
      role: 'display', now: now(), status: s.status, timer: this.timer(), sim: this.publicSim(), country: { blackoutRegion: s.country.blackoutRegion, damaged: s.country.damaged, focus: s.focus && s.focusUntil > s.elapsed ? FOCUS_NAMES[s.focus] : null },
      goals: this.goals(), events: s.events.active.map(e => this.eventView(e)), votes: Object.values(s.votes).filter(v => v.status === 'open' || s.elapsed - v.end < 8).map(v => this.voteView(v)),
      ticker: s.ticker.slice(-12), projects: this.mapProjects(), history: s.history.slice(-120),
      players: this.playersArr().map(p => ({ name: p.name, ministry: p.ministry, mname: MIN_BY_ID[p.ministry].name, color: MIN_BY_ID[p.ministry].color, icon: MIN_BY_ID[p.ministry].icon, active: this.isActive(p), busy: !!p.task, crisis: !!(p.task && p.task.crisis), points: p.points })),
      final: { status: s.final.status, goals: s.final.goals, met: s.final.met, need: s.final.need, crisisScore: s.final.crisisScore, rescue: s.final.rescue, digits: s.final.stations.map(x => x.solved ? x.digit : null), stations: s.final.stations.map(x => ({ title: x.title, theme: x.theme, solved: x.solved, digit: x.solved ? x.digit : null, members: x.members.map(id => s.players[id] ? s.players[id].name : '?') })), code: s.final.codeRevealed ? s.final.code : null },
      results: s.results, fx: s.fx.filter(f => f.to === 'all' || f.to === 'display').slice(-10), config: { ttsOn: s.config.ttsOn, players: s.config.players },
      lobby: s.status === 'lobby' ? this.playersArr().map(p => ({ name: p.name, ministry: MIN_BY_ID[p.ministry].name, color: MIN_BY_ID[p.ministry].color, icon: MIN_BY_ID[p.ministry].icon })) : null
    };
  }
  adminView() {
    const s = this.s;
    const d = this.displayView();
    d.role = 'admin';
    d.config = s.config;
    d.code = s.config.code;
    d.plannedMinistries = D.PRIORITY_ORDER.slice(0, Math.max(10, s.config.players)).map(m => MIN_BY_ID[m].name);
    d.ministries = D.MINISTRIES.map(m => ({ id: m.id, name: m.name }));
    d.playersFull = this.playersArr().map(p => ({ id: p.id, pid: p.pid, name: p.name, ministry: p.ministry, mname: MIN_BY_ID[p.ministry].name, color: MIN_BY_ID[p.ministry].color, connected: this.isActive(p), points: p.points, ap: p.ap, done: p.done, correct: p.correct,
      task: p.task ? p.task.title : null, taskType: p.task ? p.task.type : null, taskAge: p.task ? r1(s.elapsed - p.taskSince) : 0, crisis: !!(p.task && p.task.crisis), idle: r1(s.elapsed - p.lastAction), help: p.help,
      mission: this.missionState(D.MISSIONS[p.ministry].key).done, secret: p.secret ? this.secretState(p).done : null, inbox: Object.values(s.requests).filter(r => r.status === 'pending' && r.approvals[p.ministry] && r.approvals[p.ministry].status === 'pending').length }));
    d.requests = Object.values(s.requests).filter(r => ['pending', 'approved'].includes(r.status)).map(r => ({ id: r.id, project: PROJ_BY_ID[r.project].name, from: MIN_BY_ID[r.byMin].name, age: r1(s.elapsed - r.t), status: r.status, approvals: Object.keys(r.approvals).map(m => ({ name: MIN_BY_ID[m].name, status: r.approvals[m].status })) }));
    d.votesAll = Object.values(s.votes).filter(v => v.status === 'open').map(v => this.voteView(v));
    d.messages = s.messages.slice(-60).map(m => ({ t: m.t, from: m.from === 'leitung' ? 'Spielleitung' : m.from === 'system' ? 'System' : (MIN_BY_ID[m.fromMin] || {}).name, fromName: m.fromName, to: m.to === 'all' ? 'Alle' : (MIN_BY_ID[m.to] || {}).name, text: m.text }));
    d.projectsAll = D.PROJECTS.map(p => ({ id: p.id, name: p.name, owner: MIN_BY_ID[p.owner].name, status: s.projects[p.id].status }));
    d.eventDefs = Object.keys(D.EVENTS).map(k => ({ id: k, name: D.EVENTS[k].name })).concat([{ id: 'final', name: 'Finale Energiekrise' }]);
    d.scheduled = s.events.scheduled.filter(e => !e.done).map(e => ({ at: r1(e.at), name: D.EVENTS[e.def] ? D.EVENTS[e.def].name : e.def }));
    d.finalAdmin = { status: s.final.status, stations: s.final.stations.map(x => ({ title: x.title, answer: x.answer, digit: x.answer % 10, solved: x.solved, attempts: x.attempts, members: x.members.map(id => s.players[id] ? s.players[id].name : '?') })), rescue: s.final.rescue, goals: s.final.goals, minOk: s.final.minOk };
    d.goalsNow = this.goalList();
    d.log = s.log.slice(-40);
    d.interactions = Object.values(s.requests).slice(-12).map(r => ({ from: MIN_BY_ID[r.byMin].name, to: Object.keys(r.approvals).map(m => MIN_BY_ID[m].name).join(', '), project: PROJ_BY_ID[r.project].name, status: r.status }));
    return d;
  }
}

module.exports = { Game, freshState, PROJ_BY_ID, MIN_BY_ID };

};
function req(n){if(cache[n])return cache[n].exports;var m={exports:{}};cache[n]=m;defs[n].call(m.exports,m,m.exports,req);return m.exports;}
window.OE=req("./engine");window.OE.MAPDATA=req("../public/js/mapdata");window.OE.DATA=req("./data");window.OE.TASKS=req("./tasks");})();
