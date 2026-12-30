// ZASADY GRY: czysta logika, bez ekranu i bez sieci. `t` to zawsze czas w ms.
import * as D from './dane.js';

const los = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const dzien = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export function nowaGra(t) {
  const s = {
    v: 6, idGry: Math.random().toString(36).slice(2) + t.toString(36), utworzona: t, ostatnio: t,
    monety: 0, zarobione: 0, klucze: 3, n2o: 0, n2oRun: 0, n2oRazem: 0, exp: 0, poziom: 1, gwiazdki: 0, klienci: 0, klikniecia: 0,
    opcje: Array(12).fill(0), rekordOpcji: 0, kupionaPiata: false, boost: 0, resety: 0,
    budynki: { firma: 1, warsztat: 1, garaz: 1, sklep: 1, dom: 1 }, budowy: {}, kolejka2: 0,
    czesci: Array(12).fill(0), pracownicy: Array(12).fill(0), szkolenie: null, avatar: 0,
    klient: { nazwa: D.NAZWY_NAPRAW[28], praca: 0, kliki: 0 },
    energia: D.ENERGIA_MAX, oferty: [], zlecenie: null, wykonane: 0,
    nitroDo: 0, skrzynkaOd: 0, odebrane: {}, dzis: null, otwarte: [1, ...Array(11).fill(0)], odblokowanie: null,
    tydz: { nr: D.nrTygodnia(t), klienci: 0, zlecenia: 0 }, sprawdzonyTydzien: D.nrTygodnia(t) - 1,
  };
  nowyDzien(s, t); uzupelnijOferty(s);
  return s;
}

// uzupełnia brakujące pola w zapisie ze starszej wersji
export function wczytaj(dane, t) {
  const s = { ...nowaGra(t), ...dane };
  s.budynki = { firma: 1, warsztat: 1, garaz: 1, sklep: 1, dom: 1, ...dane.budynki };
  for (const k of ['opcje', 'czesci', 'pracownicy', 'otwarte']) s[k] = Array.from({ length: 12 }, (_, i) => +(dane[k]?.[i] ?? 0));
  if (s.ostatnio > t) s.ostatnio = t;
  if ((dane.v || 1) < 3) przenies(s, dane);
  if (s.v < 5) s.otwarte = s.otwarte.map((x, i) => +(i === 0 || s.opcje[i] > 0 || (s.kupionaPiata && i < 5))); // kupione wcześniej zostają odblokowane
  if (s.v < 4) { // nowe zlecenia i energia raz na dobę
    s.oferty = []; delete s.energiaOd;
    if (s.zlecenie && !s.zlecenie.nagroda) s.zlecenie.nagroda = { monety: Math.round(D.wartosc(s.budynki.garaz) * 10), exp: Math.round(D.expZlecenia(s.poziom, 5, s.budynki.garaz)), klucze: 0 };
  }
  if (s.v < 6) { // 25 poziomów rozciągnięte na 50: bonus zostaje taki sam, trwające ulepszenia kończą się na swoim nowym poziomie
    const nowy = l => Math.round(1 + (l - 1) * 49 / 24);
    for (const b of D.SKLAD_FIRMY) s.budynki[b] = s.budowy[b] ? nowy(s.budynki[b] + 1) - 1 : nowy(s.budynki[b]);
    s.oferty = []; s.nowaFirma = true;
  }
  s.v = 6; s.dzis.energia ??= 0;
  return s;
}

// zapis sprzed rozdzielenia monet i N₂O: stare monety były warte dużo mniej, więc zostaje ich tyle, ile daje pół dnia zleceń
function przenies(s, dane) {
  for (const b in s.budynki) { s.budynki[b] = Math.min(25, s.budynki[b]); if (s.budynki[b] >= 25) delete s.budowy[b]; }
  s.monety = Math.floor(Math.min(s.monety, D.wartosc(s.budynki.garaz) * 300)); s.zarobione = s.monety;
  s.n2o = 0; s.n2oRun = 0; s.n2oRazem = 0; s.nitroDo = 0; s.boost = (dane.bonusResetu || 0) / 100; delete s.bonusResetu;
  s.exp = Math.min(s.exp, D.expNaPoziom(s.poziom) - 1); s.przeniesiony = true;
}

// który z dwóch zapisów jest dalej (ta sama gra: nowsza wersja, potem wyższy poziom i EXP; inna gra: nowsza)
export const dalej = (a, b) => (a.v || 1) - (b.v || 1) || a.poziom - b.poziom || a.exp - b.exp || a.ostatnio - b.ostatnio;
export const lepszy = (a, b) => !a ? b : !b ? a
  : a.idGry === b.idGry ? (dalej(b, a) > 0 ? b : a) : (b.utworzona > a.utworzona ? b : a);

function nowyDzien(s, t) {
  const d = dzien(t);
  if (s.dzis?.data !== d) { s.dzis = { data: d, skrzynki: 0, energia: 0 }; s.energia = Math.max(s.energia, energiaMax(s)); }
  const nr = D.nrTygodnia(t);
  if (s.tydz.nr !== nr) s.tydz = { nr, klienci: 0, zlecenia: 0 };
}

// ---------- bonusy ----------
export const bonusPracownika = (i, l) => l ? D.PRACOWNICY[i].start + D.PRACOWNICY[i].krok * (l - 1) : 0;
export const boostEkipy = s => D.boostPracownikow(s.n2o); // % od N₂O na koncie
export const bonusZBoostem = (s, i, l) => bonusPracownika(i, l) * (1 + boostEkipy(s) / 100);
export const bonus = (s, typ) => Math.min(D.MAX_ZNIZKA[typ] ?? Infinity,
  D.PRACOWNICY.reduce((a, p, i) => a + (p.typ === typ ? bonusZBoostem(s, i, s.pracownicy[i]) : 0), 0)) / 100;
export const bonusWarsztatu = l => (D.skala(l) - 1) * 10;        // %
export const mnoznikGarazu = l => D.wartoscBudynku(l) / D.wartosc(1);
export const bonusFirmy = l => (l - 1) * D.BONUS_FIRMY; // %
const zFirmy = s => 1 + bonusFirmy(s.budynki.firma) / 100;
const progFirmy = (s, co) => D.PROGI_FIRMY.reduce((a, p) => a + (s.budynki.firma >= p.poziom ? p[co] || 0 : 0), 0);
export const energiaMax = s => D.ENERGIA_MAX + progFirmy(s, 'energia');
export const skrzynkiDziennie = s => D.SKRZYNKA_DZIENNIE + progFirmy(s, 'skrzynki');
export const znizkaSklepu = l => (D.skala(l) - 1) * 1.5; // %

export const mnoznik = s => zFirmy(s) * (1 + bonusWarsztatu(s.budynki.warsztat) / 100) * (1 + s.boost)
  * (1 + bonus(s, 'zarobek')) * (1 + (s.poziom - 1) / 100);
export const progi = l => D.PROGI_X2.filter(p => l >= p).length;
export const zyskOpcji = (i, l) => D.OPCJE[i].zysk * l * 2 ** progi(l);
export const nitro = (s, t) => s.nitroDo > t ? D.NITRO.mnoznik : 1;
export const zaKlienta = (s, t = Infinity) => (D.KLIENT_START + s.opcje.reduce((a, l, i) => a + zyskOpcji(i, l), 0)) * mnoznik(s) * nitro(s, t);
export const tempo = s => s.opcje.some(Boolean) ? 1 + bonus(s, 'tempo') : 0;   // praca na sekundę bez klikania
export const silaKliku = s => 1 + bonus(s, 'klik');                             // praca za kliknięcie
export const czasKlienta = s => D.pracaKlienta(s.poziom) / (tempo(s) || 1);     // sekundy na klienta bez klikania
export const naSekunde = s => tempo(s) ? zaKlienta(s) / czasKlienta(s) : 0;     // średnio, do nagród i zarobku offline
export const limitOffline = s => D.limitOffline(s.budynki.dom);
export const ranga = l => D.RANGI.filter(r => l >= r[0]).at(-1)[1];

function zarob(s, ile) { s.monety += ile; s.zarobione += ile; }
function zbierz(s, ile) { s.n2o += ile; s.n2oRun += ile; s.n2oRazem += ile; }
export const expZa = (s, ile) => Math.max(1, Math.round(ile * (1 + bonus(s, 'exp')) * zFirmy(s)));
function dodajExp(s, ile) {
  s.exp += ile;
  while (s.exp >= D.expNaPoziom(s.poziom)) { s.exp -= D.expNaPoziom(s.poziom); s.poziom++; }
}

// ---------- naprawy ----------
// N₂O i EXP wpadają dopiero, gdy pasek klienta dojdzie do końca
function pracuj(s, ile, t, reczna) {
  s.klient.praca += ile; if (reczna) s.klient.kliki += ile;
  let w = null;
  for (let cel; s.klient.praca >= (cel = D.pracaKlienta(s.poziom));) {
    const zysk = zaKlienta(s, t), reszta = s.klient.praca - cel;
    w ??= { ilu: 0, zysk: 0, exp: 0 };
    const exp = expZa(s, D.expBaza(s.poziom) * (D.EXP_LOS[0] + Math.random() * (D.EXP_LOS[1] - D.EXP_LOS[0])));
    s.klienci++; s.tydz.klienci++; s.gwiazdki += 3 + Math.round(2 * Math.min(1, s.klient.kliki / cel));
    zbierz(s, zysk); dodajExp(s, exp); w.ilu++; w.exp += exp; w.zysk += zysk;
    s.klient = { nazwa: D.NAZWY_NAPRAW[los(0, D.NAZWY_NAPRAW.length - 1)], praca: reszta, kliki: 0 };
  }
  return w;
}

const zeton = { ile: D.KLIKI_NA_SEKUNDE, od: 0 }; // hamulec na autoklikery
export function klik(s, t) {
  zeton.ile = Math.min(D.KLIKI_NA_SEKUNDE, zeton.ile + Math.max(0, t - zeton.od) / 1000 * D.KLIKI_NA_SEKUNDE); zeton.od = t;
  if (zeton.ile < 1) return null;
  zeton.ile--;
  s.klikniecia++;
  return { klient: pracuj(s, silaKliku(s), t, true) };
}

// ---------- upływ czasu ----------
// zwraca raport z przerwy, jeśli gra była zamknięta dłużej niż minutę
export function uplyw(s, t) {
  nowyDzien(s, t);
  const sek = Math.max(0, (t - s.ostatnio) / 1000);
  let raport = null, klient = null;
  if (sek > 60) {
    const liczone = Math.min(sek, limitOffline(s));
    const ile = naSekunde(s) * liczone * D.OFFLINE_WYDAJNOSC * (1 + bonus(s, 'offline'));
    zbierz(s, ile);
    if (ile > 0) raport = { sek, liczone, ile };
  } else if (sek > 0) {
    klient = pracuj(s, sek * tempo(s), t, false);
  }
  s.ostatnio = Math.max(s.ostatnio, t);

  const gotowe = [];
  for (const b in s.budowy) if (s.budowy[b].do <= t) { s.budynki[b]++; delete s.budowy[b]; gotowe.push(b); }
  if (s.szkolenie && s.szkolenie.do <= t) { s.pracownicy[s.szkolenie.i]++; gotowe.push('pracownik'); s.szkolenie = null; }
  if (s.odblokowanie && s.odblokowanie.do <= t) { s.otwarte[s.odblokowanie.i] = 1; gotowe.push('opcja'); s.odblokowanie = null; }
  uzupelnijOferty(s);
  return { raport, gotowe, klient };
}

// ---------- opcje warsztatu ----------
export const kosztOpcji = (i, l, ile = 1) => D.OPCJE[i].koszt * D.WZROST_OPCJI ** l * (D.WZROST_OPCJI ** ile - 1) / (D.WZROST_OPCJI - 1);
// lista wymagań opcji: [{ co, trzeba, jest, ok }]; kupiona opcja zostaje odblokowana
export function wymagania(s, i) {
  const jest = { poprzednia: s.opcje[i - 1], mechanik: s.poziom, ekipa: s.pracownicy.filter(Boolean).length, ...s.budynki };
  return Object.entries(D.OPCJE[i].wymaga).map(([co, trzeba]) => ({ co, trzeba, jest: jest[co], ok: jest[co] >= trzeba }));
}
export const spelnione = (s, i) => wymagania(s, i).every(w => w.ok);
export const zamknieta = (s, i) => !s.opcje[i] && !(s.otwarte[i] && spelnione(s, i));
export const moznaOdblokowac = (s, i) => !s.otwarte[i] && !s.odblokowanie && spelnione(s, i);
export function odblokuj(s, i, t) {
  if (!moznaOdblokowac(s, i)) return false;
  s.odblokowanie = { i, od: t, do: t + D.CZAS_OPCJI[i] * 1000 }; return true;
}
export function ileKupic(s, i, tryb) { // tryb: 1, 10 albo 'max'
  const l = s.opcje[i], wolne = D.MAX_OPCJA - l;
  if (tryb !== 'max') return Math.min(tryb, wolne);
  const q = D.WZROST_OPCJI, n = Math.floor(Math.log(1 + s.n2o * (q - 1) / (D.OPCJE[i].koszt * q ** l)) / Math.log(q) + 1e-9);
  return Math.max(1, Math.min(n, wolne));
}
export function kupOpcje(s, i, tryb) {
  const ile = ileKupic(s, i, tryb), koszt = kosztOpcji(i, s.opcje[i], ile);
  if (ile < 1 || zamknieta(s, i) || s.n2o < koszt) return false;
  s.n2o -= koszt; s.opcje[i] += ile;
  s.rekordOpcji = Math.max(s.rekordOpcji, s.opcje[i]); if (i === 4) s.kupionaPiata = true;
  return true;
}
// reset warsztatu: opcje i N₂O od zera, w zamian stały boost do N₂O (boosty się sumują)
export const odblokowane = s => s.opcje.filter(Boolean).length;
export const moznaReset = s => s.n2oRun >= D.RESET_N2O && odblokowane(s) >= D.RESET_OPCJE;
export const zyskResetu = s => D.zyskResetu(Math.max(D.RESET_N2O, s.n2oRun), Math.max(D.RESET_OPCJE, odblokowane(s)), s.boost);
export function resetWarsztatu(s) {
  if (!moznaReset(s)) return false;
  s.boost = Math.round((s.boost + zyskResetu(s)) * 100) / 100; s.resety++;
  s.opcje.fill(0); s.opcje[0] = 1; s.n2o = 0; s.n2oRun = 0; s.klient.praca = 0; s.klient.kliki = 0;
  return true;
}

// ---------- budynki ----------
export const kosztBudynku = (s, b) => D.BUDYNKI[b].koszt(s.budynki[b]);
export const czasBudynku = (s, b) => Math.round(D.BUDYNKI[b].czas(s.budynki[b]) * (1 - bonus(s, 'budowa')));
export const czesciBudynku = (s, b) => D.czesciBudynku(b, s.budynki[b]);
export const maCzesci = (s, potrzebne) => Object.entries(potrzebne).every(([i, n]) => s.czesci[i] >= n);
const zabierz = (s, potrzebne) => { for (const i in potrzebne) s.czesci[i] -= potrzebne[i]; };
// Firma: czego brakuje do następnego poziomu
export const sumaPracownikow = s => s.pracownicy.reduce((a, l) => a + l, 0);
export function wymaganiaFirmy(s) {
  const n = s.budynki.firma + 1;
  return [...D.SKLAD_FIRMY.map(co => ({ co, trzeba: n, jest: s.budynki[co] })), { co: 'szkolenia', trzeba: D.pracownicyFirmy(n), jest: sumaPracownikow(s) }].map(w => ({ ...w, ok: w.jest >= w.trzeba }));
}
export const firmaGotowa = s => wymaganiaFirmy(s).every(w => w.ok);
// kolejki ulepszania: jedna stała, druga kupowana (kolejka2 = do kiedy działa, -1 = na stałe)
export const druga = (s, t) => s.kolejka2 === -1 || s.kolejka2 > t;
export const wolnaKolejka = (s, t) => Object.keys(s.budowy).length < (druga(s, t) ? 2 : 1);
export function kupKolejke(s, i, t) {
  const k = D.KOLEJKI[i];
  if (!k || s.kolejka2 === -1 || s.klucze < k.klucze) return false;
  s.klucze -= k.klucze; s.kolejka2 = k.dni ? Math.max(t, s.kolejka2) + k.dni * 86400e3 : -1;
  return true;
}
export function ulepszBudynek(s, b, t) {
  if (!wolnaKolejka(s, t) || (b === 'firma' && !firmaGotowa(s)) || s.budowy[b] || s.budynki[b] >= D.MAX_BUDYNEK || s.monety < kosztBudynku(s, b) || !maCzesci(s, czesciBudynku(s, b))) return false;
  s.monety -= kosztBudynku(s, b); zabierz(s, czesciBudynku(s, b));
  s.budowy[b] = { od: t, do: t + czasBudynku(s, b) * 1000 };
  return true;
}
// pominięcie czekania: 1 klucz za każde zaczęte 5 minut, a powyżej godziny 1 klucz za 15 minut
export const kluczeZa = (koniec, t) => { const m = (koniec - t) / 60e3; return Math.max(1, m <= 60 ? Math.ceil(m / 5) : 12 + Math.ceil((m - 60) / 15)); };
const licznik = (s, co) => co === 'zlecenie' ? s.zlecenie : co === 'szkolenie' ? s.szkolenie : co === 'odblokowanie' ? s.odblokowanie : s.budowy[co];
export function pomin(s, co, t) {
  const x = licznik(s, co); if (!x || x.do <= t) return false;
  const k = kluczeZa(x.do, t); if (s.klucze < k) return false;
  s.klucze -= k; x.do = t; return true;
}

// ---------- sklep ----------
export const dostepnaCzesc = (s, i) => s.budynki.sklep >= D.CZESCI[i].sklep;
export const cenaBezZnizki = (s, i) => D.CZESCI[i].cena * D.wartoscBudynku(s.budynki.warsztat);
export const cenaCzesci = (s, i, ile = 1) => Math.ceil(cenaBezZnizki(s, i) * (1 - znizkaSklepu(s.budynki.sklep) / 100) * (1 - bonus(s, 'czesci'))) * ile;
export function kupCzesc(s, i, ile) {
  const c = cenaCzesci(s, i, ile);
  if (!dostepnaCzesc(s, i) || s.monety < c) return false;
  s.monety -= c; s.czesci[i] += ile; return true;
}

// łączenie: kilka gorszych części w jedną następną (najwyżej o jedną lepszą niż w sklepie)
export const moznaLaczyc = (s, i) => i < 11 && s.czesci[i] >= D.LACZENIE && (dostepnaCzesc(s, i + 1) || dostepnaCzesc(s, i));
export function polacz(s, i) {
  if (!moznaLaczyc(s, i)) return false;
  s.czesci[i] -= D.LACZENIE; s.czesci[i + 1]++; return true;
}
export const skrzynkaGotowa = (s, t) => s.dzis.skrzynki < skrzynkiDziennie(s) && t >= s.skrzynkaOd;
export function otworzSkrzynke(s, typ, t) {
  const def = D.SKRZYNKI[typ];
  if (typ === 'podstawowa') { if (!skrzynkaGotowa(s, t)) return null; s.dzis.skrzynki++; s.skrzynkaOd = t + D.SKRZYNKA_PRZERWA; }
  else { if (s.klucze < def.klucze) return null; s.klucze -= def.klucze; }
  const n = { exp: 0, klucze: 0, energia: 0, czesci: {} };
  const maxCz = Math.min(11, D.CZESCI.filter(c => s.budynki.sklep >= c.sklep).length); // najwyżej o jedną lepsza niż w sklepie
  const daj = (klasa, ile) => { // części z danej klasy, a gdy gracz jest za wcześnie, najlepsze dostępne
    const pula = D.CZESCI.map((c, i) => i).filter(i => D.CZESCI[i].klasa === klasa && i <= Math.max(maxCz, klasa * 3));
    for (let j = 0; j < ile; j++) { const i = pula[los(0, pula.length - 1)]; n.czesci[i] = (n.czesci[i] || 0) + 1; }
  };
  const ex = D.expBaza(s.poziom), ep = bonus(s, 'epickie'), r = Math.random();
  if (typ === 'podstawowa') {
    n.exp = expZa(s, ex * 5); n.klucze = los(1, 2); daj(0, los(5, 10));
    if (r < 0.02 + ep) daj(2, 1); else if (r < 0.2 + ep) daj(1, 1);
  } else if (typ === 'zaawansowana') {
    n.exp = expZa(s, ex * 20); n.energia = 20; daj(1, los(3, 6));
    if (r < 0.1 + ep) daj(2, los(1, 2));
  } else {
    n.exp = expZa(s, ex * 60); n.energia = 50; daj(1, los(3, 6)); daj(2, los(2, 4));
    if (r < 0.25 + ep) daj(3, los(1, 2));
  }
  dodajExp(s, n.exp); s.klucze += n.klucze; s.energia += n.energia;
  for (const i in n.czesci) s.czesci[i] += n.czesci[i];
  return n;
}

// ---------- garaż ----------
const zakres = ([a, b]) => a + Math.random() * (b - a);
function rodzaj() { let r = Math.random(); for (const k in D.RODZAJE) if ((r -= D.RODZAJE[k].szansa) < 0) return k; return 'rowno'; }
export function uzupelnijOferty(s) {
  while (s.oferty.length < 3) {
    const nazwy = D.NAZWY_NAPRAW.filter(n => n !== s.zlecenie?.nazwa && !s.oferty.some(o => o.nazwa === n)), min = los(D.ZLECENIE_MIN, D.ZLECENIE_MAX);
    s.oferty.push({ nazwa: nazwy[los(0, nazwy.length - 1)], min, rodzaj: rodzaj(), pm: zakres(D.PREMIA), pe: zakres(D.PREMIA),
      klucze: Math.random() < min * D.SZANSA_KLUCZA * (1 + bonus(s, 'klucze')) ? 1 : 0 });
  }
}
export function nagrodaZlecenia(s, o) {
  const r = D.RODZAJE[o.rodzaj], ile = o.min + D.NAGRODA_STALA;
  return {
    monety: Math.round(ile * D.wartoscBudynku(s.budynki.garaz) * r.monety * o.pm * (1 + bonus(s, 'garaz')) * zFirmy(s)),
    exp: expZa(s, D.expZlecenia(s.poziom, ile, s.budynki.garaz) * r.exp * o.pe), klucze: o.klucze,
  };
}
// najlepsza możliwa część jest o jedną lepsza niż w sklepie; długie zlecenie (7+ min) może dać dwie
function czesciZlecenia(s, min) {
  if (Math.random() >= D.szansaCzesci(min)) return {};
  const naj = Math.min(11, D.CZESCI.filter(c => s.budynki.sklep >= c.sklep).length);
  return { [Math.min(naj, Math.floor(D.jakoscCzesci(min, Math.random()) * (naj + 1)))]: min >= 7 ? los(1, 2) : 1 };
}
export const czasZlecenia = (s, o) => Math.max(60, Math.round(o.min * 60 * (1 - bonus(s, 'zlecenia')))); // nigdy krócej niż minuta
export function zacznijZlecenie(s, nr, t) {
  const o = s.oferty[nr];
  if (!o || s.zlecenie || s.energia < o.min) return false;
  s.energia -= o.min;
  s.zlecenie = { ...o, od: t, do: t + czasZlecenia(s, o) * 1000, nagroda: nagrodaZlecenia(s, o) };
  s.oferty.splice(nr, 1); uzupelnijOferty(s);
  return true;
}
export function odbierzZlecenie(s, t) {
  if (!s.zlecenie || s.zlecenie.do > t) return null;
  const n = { ...s.zlecenie.nagroda, czesci: czesciZlecenia(s, s.zlecenie.min || 5) };
  for (const i in n.czesci) s.czesci[i] += n.czesci[i];
  zarob(s, n.monety); dodajExp(s, n.exp); s.klucze += n.klucze; s.wykonane++; s.tydz.zlecenia++; s.zlecenie = null;
  return n;
}
export function noweOferty(s) { if (s.klucze < 1) return false; s.klucze--; s.oferty = []; uzupelnijOferty(s); return true; }
export const cenaEnergii = s => D.CENY_ENERGII[s.dzis.energia]; // undefined po wykorzystaniu limitu
export function kupEnergie(s) {
  const k = cenaEnergii(s);
  if (!k || s.klucze < k) return false;
  s.klucze -= k; s.energia += D.ENERGIA_PAKIET; s.dzis.energia++; return true;
}
export function wlaczNitro(s, t) {
  if (s.klucze < D.NITRO.klucze) return false;
  s.klucze -= D.NITRO.klucze; s.nitroDo = Math.max(t, s.nitroDo) + D.NITRO.czas; return true;
}

// ---------- pracownicy ----------
export const wybory = s => D.POZIOMY_WYBORU.filter(p => s.poziom >= p).length - s.pracownicy.filter(Boolean).length;
export function zatrudnij(s, i) { if (wybory(s) < 1 || s.pracownicy[i]) return false; s.pracownicy[i] = 1; return true; }
export function szkol(s, i, t) {
  const l = s.pracownicy[i], k = D.kosztPracownika(i, l);
  if (!l || l >= D.MAX_PRACOWNIK || s.szkolenie || s.monety < k) return false;
  s.monety -= k; s.szkolenie = { i, od: t, do: t + D.czasPracownika(l) * 1000 }; return true;
}

// ---------- osiągnięcia ----------
export const doOdebrania = s => D.OSIAGNIECIA.filter(o => !s.odebrane[o.id] && o.ile(s) >= o.cel);
export function odbierzOsiagniecie(s, id) {
  const o = doOdebrania(s).find(x => x.id === id); if (!o) return false;
  s.odebrane[id] = 1; s.klucze += o.klucze; return true;
}
