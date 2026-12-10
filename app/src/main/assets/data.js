// Kurslauf: Spielinhalte (Werte, Nachrichten, Erfolge, Ränge, Tipps)
window.KD = (() => {
const ASSETS = {
  NOVA:{name:'Nova Robotik', cat:'aktie', p:128, vol:0.0022, dec:2, lvl:1, d:'Industrieroboter und Lagerautomatisierung'},
  AURA:{name:'Aura Solar', cat:'aktie', p:46.2, vol:0.0028, dec:2, lvl:1, d:'Solarparks und Batteriespeicher'},
  KRYP:{name:'Krypton Coin', cat:'krypto', p:41800, vol:0.0036, dec:0, lvl:1, d:'Die größte Kryptowährung im Spiel'},
  GLDX:{name:'Goldkontrakt', cat:'rohstoff', p:1965, vol:0.0012, dec:1, lvl:1, d:'Sicherer Hafen, wenn es kracht'},
  OILX:{name:'Rohöl', cat:'rohstoff', p:78.4, vol:0.0021, dec:2, lvl:2, d:'Reagiert stark auf Konflikte und Förderquoten'},
  SILV:{name:'Silber', cat:'rohstoff', p:23.8, vol:0.0019, dec:3, lvl:2, d:'Der wilde kleine Bruder von Gold'},
  VELO:{name:'Velo Motors', cat:'aktie', p:212, vol:0.0024, dec:2, lvl:3, d:'Elektroautos und Ladenetze'},
  LUMA:{name:'Luma Token', cat:'krypto', p:3.42, vol:0.0048, dec:3, lvl:3, d:'Smart-Contract-Plattform mit großen Sprüngen'},
  MEDI:{name:'Medira Pharma', cat:'aktie', p:92.5, vol:0.0017, dec:2, lvl:4, d:'Medikamente, Studien, Zulassungen'},
  WEIZ:{name:'Weizen', cat:'rohstoff', p:612, vol:0.0016, dec:1, lvl:4, d:'Wetter und Ernten bestimmen den Preis'},
  QBIT:{name:'Qubit Systems', cat:'aktie', p:74, vol:0.0035, dec:2, lvl:5, d:'Quantencomputer: Hype oder Zukunft?'},
  DOGZ:{name:'Dogz Coin', cat:'krypto', p:0.1840, vol:0.0075, dec:4, lvl:6, d:'Meme-Coin. Kann alles. Vor allem fallen.'},
  KUPF:{name:'Kupfer', cat:'rohstoff', p:8.92, vol:0.0017, dec:3, lvl:7, d:'Steckt in jedem Kabel und jedem E-Auto'},
  PIXL:{name:'Pixel Games', cat:'aktie', p:38.5, vol:0.0027, dec:2, lvl:7, d:'Spielestudio. Ein Hit, und der Kurs fliegt'},
  VOLT:{name:'Volt Coin', cat:'krypto', p:12.6, vol:0.0055, dec:3, lvl:8, d:'Energie-Token mit riesigen Ausschlägen'},
  BANK:{name:'Hanse Bank', cat:'aktie', p:54.2, vol:0.0015, dec:2, lvl:8, d:'Solide Bank. Hängt stark an den Zinsen'},
  KAFE:{name:'Kaffee', cat:'rohstoff', p:186, vol:0.0023, dec:2, lvl:9, d:'Frost in Brasilien? Dann wird er teuer'}
};
const CATS = [['all','Alle'],['aktie','Aktien'],['krypto','Krypto'],['rohstoff','Rohstoffe']];
const CATN = {aktie:'Aktie', krypto:'Krypto', rohstoff:'Rohstoff'};

const TITLES = ['Lehrling','Chartleser','Händler','Analyst','Stratege','Profi','Fondsmanager','Marktmeister','Börsenhai','Wall-Street-Wolf','Hedgefonds-Boss','Börsenlegende'];
const LEVS = [[1,1],[2,2],[5,3],[10,5],[20,7]]; // [Hebel, ab Level]
const THEMES = [['indigo','Indigo',1,'#7a8fff'],['platin','Platin',99,'#e5e4e2'],['neon','Neon',2,'#22d3ee'],['sunset','Sunset',3,'#ff7a50'],['gold','Gold',5,'#f5c542'],['rose','Rosé',6,'#ff6fa1'],['forest','Wald',7,'#3ddc97'],['mono','Mono',9,'#a39db0']];
const BONUS = {4:'Startbonus: +2.500 €', 8:'Startbonus: +10.000 €', 10:'Goldener Rang-Rahmen', 12:'Ewiger Ruhm'};

const PHASES = [
  {id:'normal', n:'Normaler Markt', d:'Keine besondere Richtung. Such dir gute Einstiege.', bias:0, vf:1, w:4},
  {id:'bull', n:'Bullenmarkt', d:'Die Stimmung ist gut, viele Kurse neigen nach oben. Long ist heute im Vorteil.', bias:1, vf:1, w:2},
  {id:'bear', n:'Bärenmarkt', d:'Angst geht um, viele Kurse rutschen ab. Short-Trades lohnen sich eher.', bias:-1, vf:1.1, w:2},
  {id:'vol', n:'Hohe Volatilität', d:'Große Ausschläge in beide Richtungen. Kleinere Einsätze, weitere Stops!', bias:0, vf:1.6, w:1.5},
  {id:'calm', n:'Ruhiger Handel', d:'Wenig Bewegung. Geduld, kleine Ziele, enge Stops.', bias:0, vf:.7, w:1.5}
];

const NEWS = {
  aktie:{
    pos:['{n} übertrifft die Gewinnerwartungen deutlich','{n} meldet Rekordumsatz','Großauftrag für {n}','Analysten stufen {n} auf „Kaufen“ hoch','{n} kündigt Aktienrückkauf an','{n} hebt die Jahresprognose an','Investorenlegende steigt bei {n} ein','{n} gewinnt Patentstreit'],
    neg:['{n} senkt die Prognose','Rückrufaktion bei {n}','Ermittlungen gegen den Vorstand von {n}','Analysten stufen {n} auf „Verkaufen“ ab','{n} verliert wichtigen Kunden','Hackerangriff legt {n} lahm','{n}-Chef tritt überraschend zurück','Short-Seller-Report greift {n} an']
  },
  krypto:{
    pos:['Große Börse listet {n}','Wale kaufen massiv {n}','Zahlungsdienst akzeptiert jetzt {n}','{n}-Netzwerk-Upgrade erfolgreich','ETF-Antrag auf {n} eingereicht','Prominenter Tweet über {n} geht viral'],
    neg:['Hack bei Krypto-Börse: {n} unter Druck','Gerüchte über Verbot von {n}','Großer Halter verkauft {n}-Bestände','Netzwerkausfall bei {n}','Aufsicht ermittelt gegen {n}-Gründer','Liquidationswelle trifft {n}']
  },
  rohstoff:{
    pos:['Lieferengpass treibt {n}','Starke Nachfrage aus Asien nach {n}','Lagerbestände bei {n} fallen stark','Streik bei Produzenten: {n} wird knapp','Fonds schichten in {n} um'],
    neg:['Überangebot drückt {n}','Lager voll: {n} unter Druck','Rekordproduktion bei {n}','Nachfrage nach {n} bricht ein','Großhändler stößt {n} ab']
  }
};
const SPECIAL = {
  NOVA:{pos:['Nova Robotik liefert 10.000 Roboter an Logistikriesen'],neg:['Nova-Roboter legt Fabrik lahm: Software-Fehler']},
  AURA:{pos:['Regierung verdoppelt Solarförderung: Aura Solar gefragt'],neg:['Strafzölle auf Solarmodule treffen Aura Solar']},
  VELO:{pos:['Velo Motors stellt Akku mit 1.000 km Reichweite vor'],neg:['Velo Motors muss 80.000 Autos zurückrufen']},
  MEDI:{pos:['Medira Pharma: Durchbruch in Phase-3-Studie','Zulassung für neues Medira-Medikament'],neg:['Medira-Studie gescheitert','Zulassungsbehörde lehnt Medira-Mittel ab']},
  QBIT:{pos:['Qubit Systems knackt 1.000-Qubit-Marke'],neg:['Studie: Qubit-Rechner langsamer als gedacht']},
  DOGZ:{pos:['Dogz Coin wird Maskottchen eines Fußballklubs','„To the moon!“ Dogz-Community startet Kaufaktion'],neg:['Dogz-Entwickler verschwinden mit Projektkasse (Gerücht)','Dogz Coin: Großer Wal verkauft alles']},
  LUMA:{pos:['Luma Token: Großbank baut auf Luma-Netzwerk'],neg:['Fehler im Luma-Smart-Contract entdeckt']},
  OILX:{pos:['Förderländer kürzen Ölproduktion','Konflikt in Förderregion: Öl wird knapp'],neg:['Förderländer drehen den Ölhahn auf','Milder Winter: weniger Ölbedarf']},
  GLDX:{pos:['Zentralbanken kaufen Gold in Rekordmenge'],neg:['Starker Euro drückt den Goldpreis']},
  WEIZ:{pos:['Dürre bedroht Weizenernte','Exportstopp großer Weizenländer'],neg:['Rekordernte: Weizen im Überfluss']},
  SILV:{pos:['Solarboom erhöht Silberbedarf'],neg:['Industrie braucht weniger Silber']},
  KUPF:{pos:['E-Auto-Boom: Kupfer wird knapp','Mine in Chile wegen Streik geschlossen'],neg:['Bauflaute drückt Kupferpreis']},
  PIXL:{pos:['Pixel Games: Neues Spiel bricht Verkaufsrekord','Trailer von Pixel Games geht viral'],neg:['Pixel Games verschiebt Mega-Spiel um ein Jahr','Bugs und Abstürze: Spieler stürmen gegen Pixel Games']},
  VOLT:{pos:['Stromkonzern zahlt mit Volt Coin'],neg:['Volt-Coin-Börse friert Auszahlungen ein']},
  BANK:{pos:['Hanse Bank verdient an höheren Zinsen prächtig'],neg:['Hanse Bank muss Milliarde abschreiben','Kunden heben massenhaft Geld ab: Sorge um Hanse Bank']},
  KAFE:{pos:['Frost in Brasilien vernichtet Kaffeeernte'],neg:['Rekordernte: Kaffee so billig wie lange nicht']}
};
const MACRO = [
  {t:'Zentralbank senkt überraschend die Zinsen', fx:{aktie:1,krypto:1,rohstoff:.5}},
  {t:'Zentralbank erhöht die Zinsen', fx:{aktie:-1,krypto:-1,rohstoff:-.3}},
  {t:'Inflationsdaten schocken die Märkte', fx:{aktie:-.8,krypto:-.6,rohstoff:1}},
  {t:'Starke Arbeitsmarktdaten: Wirtschaft brummt', fx:{aktie:.9,krypto:.4,rohstoff:.5}},
  {t:'Rezessionsangst: Anleger fliehen in sichere Häfen', fx:{aktie:-1,krypto:-.8,rohstoff:-.3}, gold:1.4},
  {t:'Neue Krypto-Regulierung angekündigt', fx:{krypto:-1.2}},
  {t:'Großbanken steigen in den Kryptohandel ein', fx:{krypto:1.2}},
  {t:'Handelsabkommen unterzeichnet', fx:{aktie:.8,rohstoff:.6}},
  {t:'Geopolitische Spannungen nehmen zu', fx:{aktie:-.7,rohstoff:.9}, gold:1.3},
  {t:'Tech-Rally: Anleger stürzen sich auf Zukunftswerte', fx:{aktie:.8}, only:['NOVA','QBIT','VELO','AURA','PIXL']},
  {t:'Bankenkrise: Sorge um das Finanzsystem', fx:{aktie:-1,krypto:.6}, gold:1.4},
  {t:'Rekordhitze und Dürre in mehreren Anbaugebieten', fx:{rohstoff:.8}, only:['WEIZ','KAFE']},
  {t:'Chinas Wirtschaft wächst stärker als erwartet', fx:{rohstoff:1,aktie:.4}, only:['KUPF','OILX','SILV','NOVA','VELO']},
  {t:'Krypto-Winter: Anleger ziehen Geld ab', fx:{krypto:-1.3}},
  {t:'Halving-Euphorie erfasst den Kryptomarkt', fx:{krypto:1.3}}
];

const MISSIONS = [
  {id:'win3', t:'Gewinne 3 Trades', n:3},
  {id:'sl3', t:'Eröffne 3 Trades mit Stop-Loss', n:3},
  {id:'shortwin', t:'Mach einen Short-Trade mit Gewinn', n:1},
  {id:'tp', t:'Lass einen Take-Profit auslösen', n:1},
  {id:'ret2', t:'Schließ den Tag mit mehr als +2 %', n:1},
  {id:'trend', t:'Zeichne eine Trendlinie', n:1, pro:true},
  {id:'rsilong', t:'Kauf long bei RSI unter 35 und gewinne', n:1, pro:true},
  {id:'two', t:'Handle zwei verschiedene Werte', n:2},
  {id:'nolev', t:'Gewinne einen Trade ohne Hebel (1×)', n:1},
  {id:'news', t:'Mach Gewinn mit einem News-Trade', n:1},
  {id:'cats', t:'Handle in 2 Kategorien (Aktie, Krypto, Rohstoff)', n:2},
  {id:'big', t:'Mach 200 € Gewinn mit einem Trade', n:1},
  {id:'five', t:'Schließ 5 Trades ab', n:5}
];

const DAILY = [
  {id:'profit', t:'Verdiene heute 750 € Gewinn', n:750, unit:'€'},
  {id:'wins', t:'Gewinne heute 8 Trades', n:8},
  {id:'news', t:'Gewinne heute 2 News-Trades', n:2},
  {id:'streak', t:'Schaff eine Serie von 4 Gewinn-Trades', n:4},
  {id:'days', t:'Schließ heute 2 Handelstage im Plus ab', n:2},
  {id:'short', t:'Verdiene heute 400 € mit Short-Trades', n:400, unit:'€'},
  {id:'krypto', t:'Verdiene heute 400 € mit Krypto', n:400, unit:'€'},
  {id:'rohstoff', t:'Verdiene heute 300 € mit Rohstoffen', n:300, unit:'€'},
  {id:'tp', t:'Lass heute 3 Take-Profits auslösen', n:3}
];

// Erfolge: test(S) wird nach jedem Ereignis geprüft
const ACH = [
  {id:'first', i:'🚀', t:'Erster Trade', d:'Eröffne deinen ersten Trade', x:20, f:s=>s.st.opened>=1},
  {id:'win1', i:'💰', t:'Erster Gewinn', d:'Schließ einen Trade im Plus', x:20, f:s=>s.st.wins>=1},
  {id:'t10', i:'🔟', t:'Warmgelaufen', d:'10 Trades abgeschlossen', x:40, f:s=>s.st.trades>=10},
  {id:'t50', i:'📈', t:'Vielhändler', d:'50 Trades abgeschlossen', x:80, f:s=>s.st.trades>=50},
  {id:'t250', i:'🏭', t:'Handelsmaschine', d:'250 Trades abgeschlossen', x:200, f:s=>s.st.trades>=250},
  {id:'t1000', i:'🤖', t:'Algorithmus', d:'1.000 Trades abgeschlossen', x:500, f:s=>s.st.trades>=1000},
  {id:'big500', i:'💵', t:'Fetter Fang', d:'500 € Gewinn mit einem Trade', x:60, f:s=>s.st.best>=500},
  {id:'big2k', i:'💎', t:'Volltreffer', d:'2.000 € Gewinn mit einem Trade', x:150, f:s=>s.st.best>=2000},
  {id:'big10k', i:'👑', t:'Jackpot', d:'10.000 € Gewinn mit einem Trade', x:400, f:s=>s.st.best>=10000},
  {id:'eq15', i:'🥉', t:'15.000 €', d:'Kontostand von 15.000 €', x:60, f:s=>s.st.maxEq>=15000},
  {id:'eq25', i:'🥈', t:'25.000 €', d:'Kontostand von 25.000 €', x:120, f:s=>s.st.maxEq>=25000},
  {id:'eq50', i:'🥇', t:'50.000 €', d:'Kontostand von 50.000 €', x:250, f:s=>s.st.maxEq>=50000},
  {id:'eq100', i:'🏆', t:'Sechsstellig', d:'Kontostand von 100.000 €', x:500, f:s=>s.st.maxEq>=100000},
  {id:'eq1m', i:'🛥️', t:'Millionär', d:'Kontostand von 1.000.000 €', x:2000, f:s=>s.st.maxEq>=1000000},
  {id:'str5', i:'🔥', t:'Heiße Hand', d:'5 Gewinn-Trades in Folge', x:80, f:s=>s.st.bestStreak>=5},
  {id:'str10', i:'☄️', t:'Unaufhaltsam', d:'10 Gewinn-Trades in Folge', x:250, f:s=>s.st.bestStreak>=10},
  {id:'short10', i:'🐻', t:'Bärenjäger', d:'10 Short-Trades mit Gewinn', x:80, f:s=>s.st.shortWins>=10},
  {id:'long10', i:'🐂', t:'Bullenreiter', d:'10 Long-Trades mit Gewinn', x:80, f:s=>s.st.longWins>=10},
  {id:'news1', i:'📰', t:'Nachrichtenleser', d:'Gewinn mit einem News-Trade', x:40, f:s=>s.st.newsWins>=1},
  {id:'news10', i:'🗞️', t:'Insider (legal!)', d:'10 News-Trades mit Gewinn', x:150, f:s=>s.st.newsWins>=10},
  {id:'tp10', i:'🎯', t:'Scharfschütze', d:'10 Take-Profits ausgelöst', x:80, f:s=>s.st.tp>=10},
  {id:'sl10', i:'🛡️', t:'Diszipliniert', d:'10 Stop-Losses ausgelöst (gehört dazu!)', x:40, f:s=>s.st.sl>=10},
  {id:'lev10', i:'⚡', t:'Hebelkünstler', d:'Gewinn mit 10× Hebel', x:80, f:s=>s.st.lev10>=1},
  {id:'lev20', i:'🌋', t:'Wahnsinn', d:'Gewinn mit 20× Hebel', x:150, f:s=>s.st.lev20>=1},
  {id:'liq', i:'💥', t:'Lehrgeld', d:'Werde einmal liquidiert', x:20, f:s=>s.st.liq>=1},
  {id:'allcat', i:'🌍', t:'Allrounder', d:'Gewinne in allen drei Kategorien', x:60, f:s=>s.st.catWins&&Object.keys(s.st.catWins).length>=3},
  {id:'allsym', i:'🗺️', t:'Weltenbummler', d:'Jeden einzelnen Wert gehandelt', x:300, f:s=>Object.keys(s.st.perSym||{}).length>=Object.keys(ASSETS).length},
  {id:'day5', i:'☀️', t:'Guter Tag', d:'Einen Handelstag mit +5 % abgeschlossen', x:80, f:s=>s.best!=null&&s.best>=5},
  {id:'day10', i:'🌞', t:'Traumtag', d:'Einen Handelstag mit +10 % abgeschlossen', x:200, f:s=>s.best!=null&&s.best>=10},
  {id:'days7', i:'📅', t:'Eine Woche', d:'7 Handelstage gespielt', x:60, f:s=>s.st.days>=7},
  {id:'days30', i:'🗓️', t:'Ein Monat', d:'30 Handelstage gespielt', x:200, f:s=>s.st.days>=30},
  {id:'green5', i:'🍀', t:'Grüne Serie', d:'5 Plus-Tage hintereinander', x:150, f:s=>s.st.bestGreen>=5},
  {id:'mis', i:'✅', t:'Pflichtbewusst', d:'Alle 3 Missionen eines Tages', x:60, f:s=>s.st.allMis>=1},
  {id:'mis10', i:'📋', t:'Musterschüler', d:'10-mal alle Missionen geschafft', x:200, f:s=>s.st.allMis>=10},
  {id:'daily1', i:'⭐', t:'Herausforderer', d:'Eine Tages-Challenge geschafft', x:40, f:s=>s.st.dailyDone>=1},
  {id:'daily7', i:'🌟', t:'Challenge-Serie', d:'7 Tage Challenge-Serie', x:300, f:s=>s.daily&&s.daily.best>=7},
  {id:'login7', i:'🔑', t:'Stammgast', d:'7 Tage in Folge gespielt', x:150, f:s=>s.login&&s.login.best>=7},
  {id:'crash', i:'🧯', t:'Krisenfest', d:'Gewinn während eines Flash-Crashs', x:150, f:s=>s.st.crashWin>=1},
  {id:'phoenix', i:'🦅', t:'Phönix', d:'Nach einer Pleite wieder auf 20.000 €', x:150, f:s=>s.st.phoenix>=1},
  {id:'lvl5', i:'🎖️', t:'Aufsteiger', d:'Level 5 erreicht', x:0, f:(s,l)=>l>=5},
  {id:'lvl10', i:'🦈', t:'Börsenhai', d:'Level 10 erreicht', x:0, f:(s,l)=>l>=10},
  {id:'draw', i:'✏️', t:'Chart-Künstler', d:'10 Linien in den Chart gezeichnet', x:30, f:s=>s.st.draws>=10},
  {id:'dogz', i:'🐶', t:'Zum Mond', d:'1.000 € Gewinn mit Dogz Coin', x:150, f:s=>(s.st.perSym.DOGZ||0)>=1000},
  {id:'gold', i:'🪙', t:'Goldfinger', d:'1.000 € Gewinn mit Gold', x:100, f:s=>(s.st.perSym.GLDX||0)>=1000},
  {id:'wheel', i:'🎡', t:'Dreh am Rad', d:'Das Glücksrad gedreht', x:20, f:s=>s.st.spins>=1},
  {id:'wheel30', i:'🎰', t:'Radprofi', d:'30-mal am Glücksrad gedreht', x:150, f:s=>s.st.spins>=30},
  {id:'jackpot', i:'🤑', t:'Jackpot!', d:'Den Rad-Jackpot geknackt', x:300, f:s=>s.st.jackpots>=1},
  {id:'shop1', i:'🛒', t:'Investition', d:'Erstes Upgrade im Shop gekauft', x:30, f:s=>s.st.buys>=1},
  {id:'shopall', i:'🏦', t:'Voll ausgestattet', d:'Alle Upgrades auf Maximum', x:500, f:s=>s.st.maxed>=1},
  {id:'shield', i:'🧱', t:'Gerettet', d:'Ein Schutzschild hat dich gerettet', x:40, f:s=>s.st.shields>=1},
  {id:'insider', i:'🕵️', t:'Gut vernetzt', d:'Gewinn nach einem Insider-Tipp', x:80, f:s=>s.st.insiderWins>=1},
  {id:'promo', i:'⬆️', t:'Aufstieg', d:'In eine höhere Liga aufgestiegen', x:100, f:s=>s.st.promos>=1},
  {id:'champ', i:'🏅', t:'Saisonsieger', d:'Eine Liga-Saison auf Platz 1 beendet', x:250, f:s=>s.st.champs>=1},
  {id:'diamond', i:'💠', t:'Diamant', d:'Die Diamant-Liga erreicht', x:400, f:s=>s.league&&s.league.tier>=4},
  {id:'legend', i:'🌌', t:'Legendenliga', d:'Die höchste Liga erreicht', x:800, f:s=>s.league&&s.league.tier>=5},
  {id:'ipo', i:'🔔', t:'Börsengang', d:'Deinen ersten Börsengang gemacht', x:500, f:s=>s.prestige>=1},
  {id:'ipo3', i:'🌠', t:'Serien-Gründer', d:'Drei Börsengänge gemacht', x:1000, f:s=>s.prestige>=3},
  {id:'combo', i:'🧨', t:'Combo-König', d:'Combo-Multiplikator ×2 erreicht', x:200, f:s=>s.st.streak>=10},
  {id:'prog', i:'🔮', t:'Hellseher', d:'5 Tagesprognosen richtig getippt', x:120, f:s=>(s.st.progWins||0)>=5},
  {id:'card1', i:'🃏', t:'Sammler', d:'Erste Sammelkarte bekommen', x:30, f:s=>Object.keys(s.cards||{}).length>=1},
  {id:'cardg', i:'🎴', t:'Goldkarte', d:'Eine Sammelkarte auf Gold gebracht', x:200, f:s=>Object.values(s.cards||{}).some(t=>t>=2)},
  {id:'limit', i:'⏱️', t:'Geduldig', d:'5 Limit-Orders ausgelöst', x:80, f:s=>(s.st.limits||0)>=5},
  {id:'trail', i:'🪝', t:'Nachgezogen', d:'Ein nachziehender Stop hat Gewinn gesichert', x:60, f:s=>s.st.trailWins>=1}
];

// Shop: dauerhafte Upgrades (Preise je Stufe)
const SHOP = [
  {id:'fee', i:'🧾', t:'Rabatt-Broker', d:'Jede Stufe senkt die Gebühren um 25 %.', p:[4000,12000,30000]},
  {id:'insider', i:'🕵️', t:'Insider-Netzwerk', d:'Stufe 1: Du erfährst oft 2 Kerzen vorher, dass eine Meldung kommt. Stufe 2: auch in welche Richtung.', p:[8000,25000]},
  {id:'analyst', i:'🔭', t:'Analysten-Abo', d:'Zeigt im Chart eine Einschätzung zum Trend. Stufe 1 liegt zu 70 % richtig, Stufe 2 zu 85 %.', p:[6000,20000]},
  {id:'trail', i:'🪝', t:'Nachziehender Stop', d:'Schaltet „Stop nachziehen“ frei: Der Stop-Loss wandert automatisch mit, wenn der Kurs für dich läuft.', p:[7500]},
  {id:'zins', i:'🏦', t:'Zinskonto', d:'Freies Geld bekommt nach jedem Handelstag 0,5 % Zinsen pro Stufe.', p:[5000,15000,40000]},
  {id:'bonus', i:'🎁', t:'VIP-Status', d:'Täglicher Login-Bonus und Challenge-Belohnung +50 % pro Stufe.', p:[6000,18000]},
  {id:'mis', i:'📋', t:'Missions-Brett', d:'Eine zusätzliche Tagesmission (4 statt 3).', p:[5000]},
  {id:'wheel', i:'🎡', t:'Goldenes Rad', d:'Bessere Gewinne beim Glücksrad.', p:[10000]}
];
const BOOST = [
  {id:'xp2', i:'⚡', t:'XP-Turbo', d:'Doppelte XP für den aktuellen Handelstag.', p:2000},
  {id:'shield', i:'🧱', t:'Schutzschild', d:'Der nächste Verlust-Trade wird erstattet (bis 1.500 €).', p:1500},
  {id:'nofee', i:'🆓', t:'Gebührenfrei', d:'Keine Gebühren für den aktuellen Handelstag.', p:1000},
  {id:'spin', i:'🎡', t:'Extra-Dreh', d:'Ein zusätzlicher Dreh am Glücksrad.', p:2500}
];
// Glücksrad: [Text, Art, Wert, Gewicht, Farbe-Variable]
const WHEEL = [
  ['250 €','cash',250,16,'acc'],['100 XP','xp',100,12,'acc2'],['750 €','cash',750,12,'up'],['XP-Turbo','boost','xp2',8,'gold'],
  ['500 €','cash',500,14,'acc'],['Schild','boost','shield',8,'down'],['250 XP','xp',250,7,'acc2'],['2.000 €','cash',2000,6,'up'],
  ['Gebührenfrei','boost','nofee',8,'sma'],['JACKPOT 10.000 €','cash',10000,1,'gold']
];
const LEAGUES = [['Bronze','🥉'],['Silber','🥈'],['Gold','🥇'],['Platin','💿'],['Diamant','💠'],['Legende','🌌']];
const BOTS = [['Börsen-Bernd','🧔'],['Krypto-Kim','🦊'],['Gold-Gisela','👵'],['Daytrader-Dieter','😎'],['Hebel-Hanna','🤸'],['Chart-Chris','🧑‍💻'],['Bullen-Bea','🐂'],['Bären-Ben','🐻'],['Momo-Max','🚀'],['Zins-Zoe','🦉'],['Dividenden-Didi','🧓'],['Algo-Alex','🤖'],['Wolf-Werner','🐺'],['Lena Long','🦄'],['Sven Short','🦈'],['Penny-Paula','🐞'],['Fondsfrau Frieda','👩‍💼'],['Tick-Tom','⏱️']];


const TIPS = [
  ['Stop-Loss zuerst','Profis überlegen zuerst, wie viel sie verlieren dürfen, und erst dann, was sie gewinnen könnten.'],
  ['Chance-Risiko-Verhältnis','Ein Take-Profit doppelt so weit weg wie der Stop-Loss heißt: Du darfst öfter falsch liegen und trotzdem gewinnen.'],
  ['Der Trend ist dein Freund','Handle eher in Richtung des Trends. Liegt der Kurs über dem gleitenden Durchschnitt, ist Long oft im Vorteil.'],
  ['Hebel schneidet in beide Richtungen','10× Hebel heißt: 1 % Kursbewegung sind 10 % auf deinen Einsatz. Auch nach unten.'],
  ['RSI','Unter 30 gilt ein Wert als „überverkauft“, über 70 als „überkauft“. Das ist ein Hinweis, kein Versprechen.'],
  ['News handeln','Nach einer Meldung bewegt sich der Kurs oft noch einige Kerzen weiter. Wer schnell ist, fährt mit.'],
  ['Gerüchte','Gerüchte stimmen nicht immer. Manchmal dreht der Kurs, sobald klar wird, dass nichts dran war.'],
  ['Nicht alles auf eine Karte','Verteile dein Geld. Ein einzelner Trade sollte dein Konto nicht ruinieren können.'],
  ['Verluste begrenzen, Gewinne laufen lassen','Viele Anfänger schließen Gewinner zu früh und halten Verlierer zu lang. Mach es andersherum.'],
  ['Bollinger-Bänder','Berührt der Kurs das obere Band, ist er weit gestiegen. Enge Bänder kündigen oft große Bewegungen an.'],
  ['Unterstützung und Widerstand','Zeichne Linien an Preise, an denen der Kurs schon mehrmals gedreht hat. Dort dreht er oft wieder.'],
  ['Krypto ist wild','Kryptowerte schwanken viel stärker als Gold. Nimm dort kleinere Einsätze oder weitere Stops.'],
  ['Sektoren laufen zusammen','Krypto-Werte bewegen sich oft gemeinsam, Aktien auch. Eine Nachricht kann eine ganze Gruppe bewegen.'],
  ['Gold als sicherer Hafen','Bei schlechten Nachrichten fallen Aktien oft, während Gold steigt.'],
  ['Gebühren','Jeder Trade kostet 0,05 % Gebühr. Wer ständig rein und raus geht, zahlt viel.'],
  ['Bärenmarkt','Fallende Kurse sind auch eine Chance: Mit Short verdienst du, wenn der Kurs sinkt.'],
  ['Geduld','Der beste Trade ist manchmal kein Trade. Warte auf ein klares Signal.'],
  ['Teilgewinne','Mit „Halbe schließen“ sicherst du einen Teil des Gewinns und lässt den Rest weiterlaufen.']
];


// Karriere: [Titel, Beschreibung, Fortschritt(S)->[ist,soll], Geld]
const lg = s => s.league?s.league.tier:0;
const CAREER = [
  ['Der erste Schritt','Eröffne deinen ersten Trade', s=>[s.st.opened,1], 500],
  ['Erste Gewinne','Gewinne 3 Trades', s=>[s.st.wins,3], 750],
  ['Ziel getroffen','Lass 2 Take-Profits auslösen', s=>[s.st.tp,2], 1000],
  ['Zeitung lesen','Gewinne 2 News-Trades', s=>[s.st.newsWins,2], 1000],
  ['Ein guter Tag','Beende einen Handelstag im Plus', s=>[s.st.bestGreen,1], 1000],
  ['Wachstum','Erreiche 12.500 € Kontostand', s=>[Math.floor(s.st.maxEq),12500], 1500],
  ['Die Liga ruft','Spiele eine komplette Liga-Saison', s=>[(s.league?s.league.season:1)-1,1], 2000],
  ['Allrounder','Gewinne mit Aktie, Krypto und Rohstoff', s=>[Object.keys(s.st.catWins||{}).length,3], 2000],
  ['Erste Investition','Kauf ein Upgrade im Shop', s=>[s.st.buys,1], 1500],
  ['Heiße Hand','Schaff 5 Gewinne in Folge', s=>[s.st.bestStreak,5], 2500],
  ['Viertel-Hunderter','Erreiche 25.000 € Kontostand', s=>[Math.floor(s.st.maxEq),25000], 3000],
  ['Gegen den Strom','Gewinne 15 Short-Trades', s=>[s.st.shortWins,15], 3000],
  ['Hebelwirkung','Gewinne einen Trade mit 10× Hebel', s=>[s.st.lev10,1], 3000],
  ['Aufsteiger','Erreiche die Silber-Liga', s=>[lg(s),1], 4000],
  ['Routine','Schließ 50 Trades ab', s=>[s.st.trades,50], 4000],
  ['Halbe Sechsstelligkeit','Erreiche 50.000 € Kontostand', s=>[Math.floor(s.st.maxEq),50000], 6000],
  ['Gold wert','Erreiche die Gold-Liga', s=>[lg(s),2], 8000],
  ['Gut vernetzt','Gewinne 3 Trades nach Insider-Tipps', s=>[s.st.insiderWins,3], 6000],
  ['Sechsstellig','Erreiche 100.000 € Kontostand', s=>[Math.floor(s.st.maxEq),100000], 10000],
  ['Die Glocke läutet','Mach deinen ersten Börsengang', s=>[s.prestige||0,1], 25000],
  ['Platin-Status','Erreiche die Platin-Liga', s=>[lg(s),3], 20000],
  ['Profi-Händler','Schließ 250 Trades ab', s=>[s.st.trades,250], 15000],
  ['Diamantenhände','Erreiche die Diamant-Liga', s=>[lg(s),4], 30000],
  ['Serien-Gründer','Mach deinen zweiten Börsengang', s=>[s.prestige||0,2], 50000],
  ['Börsenlegende','Erreiche die Legenden-Liga', s=>[lg(s),5], 100000]
];
// Wochenaufträge: [id, Text, Ziel]
const WEEKLY = [
  ['profit','Verdiene 5.000 € Gewinn',5000],['wins','Gewinne 30 Trades',30],['days','Spiele 5 Handelstage',5],
  ['news','Gewinne 6 News-Trades',6],['tp','Lass 10 Take-Profits auslösen',10],['trades','Schließ 50 Trades ab',50],
  ['green','Beende 3 Handelstage im Plus',3],['sotd','Gewinne 8 Trades mit der Aktie des Tages',8],['short','Verdiene 2.000 € mit Short-Trades',2000]
];
const AVATARS = ['🫵','😎','🦊','🐺','🦈','🐂','🐻','🦉','🤖','👑','🧠','🚀','💎','🐲','🦄','🐸'];

return {CAREER, WEEKLY, AVATARS, ASSETS, CATS, CATN, TITLES, LEVS, THEMES, BONUS, PHASES, NEWS, SPECIAL, MACRO, MISSIONS, DAILY, ACH, TIPS, SHOP, BOOST, WHEEL, LEAGUES, BOTS};
})();
