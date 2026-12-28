// ZASADY GRY: czysta logika, bez ekranu i bez sieci. `t` to zawsze czas w ms.
import * as D from './dane.js';

const los = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const dzien = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export function nowaGra(t) {
  const s = {
    v: 2, idGry: Math.random().toString(36).slice(2) + t.toString(36), utworzona: t, ostatnio: t,
    monety: 0, zarobione: 0, klucze: 3, n2o: 0, exp: 0, poziom: 1, gwiazdki: 0, klienci: 0, klikniecia: 0,
    opcje: Array(12).fill(0), rekordOpcji: 0, kupionaPiata: false, bonusResetu: 0, resety: 0,
    budynki: { warsztat: 1, garaz: 1, sklep: 1, dom: 1 }, budowy: {},
    czesci: Array(12).fill(0), pracownicy: Array(12).fill(0), szkolenie: null, avatar: 0,
    klient: { nazwa: D.NAZWY_NAPRAW[28], praca: 0, kliki: 0 },
    energia: D.ENERGIA_MAX, energiaOd: t, oferty: [], zlecenie: null, wykonane: 0,
    nitroDo: 0, skrzynkaOd: 0, odebrane: {}, dzis: null,
  };
  nowyDzien(s, t); uzupelnijOferty(s);
  return s;
}

// uzupełnia brakujące pola w zapisie ze starszej wersji
export function wczytaj(dane, t) {
  const s = { ...nowaGra(t), ...dane };
  s.budynki = { warsztat: 1, garaz: 1, sklep: 1, dom: 1, ...dane.budynki };
  for (const k of ['opcje', 'czesci', 'pracownicy']) s[k] = Array.from({ length: 12 }, (_, i) => +(dane[k]?.[i] ?? 0));
  if (s.ostatnio > t) s.ostatnio = t;
  return s;
}

// który z dwóch zapisów jest dalej (ta sama gra: większy dorobek, inna gra: nowsza)
export const lepszy = (a, b) => !a ? b : !b ? a
  : a.idGry === b.idGry ? (b.zarobione > a.zarobione ? b : a) : (b.utworzona > a.utworzona ? b : a);

function nowyDzien(s, t) {
  const d = dzien(t);
  if (s.dzis?.data !== d) s.dzis = { data: d, skrzynki: 0, klucze: 0, energia: 0 };
}

// ---------- bonusy ----------
export const bonusPracownika = (i, l) => l ? D.PRACOWNICY[i].start + D.PRACOWNICY[i].krok * (l - 1) : 0;
export const bonus = (s, typ) => D.PRACOWNICY.reduce((a, p, i) => a + (p.typ === typ ? bonusPracownika(i, s.pracownicy[i]) : 0), 0) / 100;
export const bonusWarsztatu = l => (l - 1) * 10;        // %
export const bonusGarazu = l => (l - 1) * 8;            // %
export const znizkaSklepu = l => Math.min(38, (l - 1) * 2); // %

export const mnoznik = s => (1 + bonusWarsztatu(s.budynki.warsztat) / 100) * (1 + s.bonusResetu / 100)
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
function dodajExp(s, ile) {
  s.exp += ile * (1 + bonus(s, 'exp'));
  while (s.exp >= D.expNaPoziom(s.poziom)) { s.exp -= D.expNaPoziom(s.poziom); s.poziom++; }
}

// ---------- naprawy ----------
// pieniądze wpadają dopiero, gdy pasek klienta dojdzie do końca
function pracuj(s, ile, t, reczna) {
  s.klient.praca += ile; if (reczna) s.klient.kliki += ile;
  let w = null;
  for (let cel; s.klient.praca >= (cel = D.pracaKlienta(s.poziom));) {
    const zysk = zaKlienta(s, t), reszta = s.klient.praca - cel;
    w ??= { ilu: 0, zysk: 0, klucz: 0 };
    s.klienci++; s.gwiazdki += 3 + Math.round(2 * Math.min(1, s.klient.kliki / cel));
    zarob(s, zysk); dodajExp(s, 5); w.ilu++; w.zysk += zysk;
    if (s.dzis.klucze < D.KLUCZE_Z_NAPRAW && Math.random() < 0.03) { w.klucz++; s.klucze++; s.dzis.klucze++; }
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
    zarob(s, ile);
    if (ile > 0) raport = { sek, liczone, ile };
  } else if (sek > 0) {
    klient = pracuj(s, sek * tempo(s), t, false);
  }
  s.ostatnio = Math.max(s.ostatnio, t);

  const co = D.ENERGIA_CO / (1 + bonus(s, 'energia'));
  if (s.energia >= D.ENERGIA_MAX) s.energiaOd = t;
  else { const n = Math.floor((t - s.energiaOd) / co);
    if (n > 0) { s.energia = Math.min(D.ENERGIA_MAX, s.energia + n); s.energiaOd += n * co; } }

  const gotowe = [];
  for (const b in s.budowy) if (s.budowy[b].do <= t) { s.budynki[b]++; delete s.budowy[b]; gotowe.push(b); if (b === 'garaz') { s.oferty = []; } }
  if (s.szkolenie && s.szkolenie.do <= t) { s.pracownicy[s.szkolenie.i]++; gotowe.push('pracownik'); s.szkolenie = null; }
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
export const zamknieta = (s, i) => !s.opcje[i] && wymagania(s, i).some(w => !w.ok);
export function ileKupic(s, i, tryb) { // tryb: 1, 10 albo 'max'
  const l = s.opcje[i], wolne = D.MAX_OPCJA - l;
  if (tryb !== 'max') return Math.min(tryb, wolne);
  const q = D.WZROST_OPCJI, n = Math.floor(Math.log(1 + s.monety * (q - 1) / (D.OPCJE[i].koszt * q ** l)) / Math.log(q) + 1e-9);
  return Math.max(1, Math.min(n, wolne));
}
export function kupOpcje(s, i, tryb) {
  const ile = ileKupic(s, i, tryb), koszt = kosztOpcji(i, s.opcje[i], ile);
  if (ile < 1 || zamknieta(s, i) || s.monety < koszt) return false;
  s.monety -= koszt; s.opcje[i] += ile;
  s.rekordOpcji = Math.max(s.rekordOpcji, s.opcje[i]); if (i === 4) s.kupionaPiata = true;
  return true;
}
// reset opcji: bonus zależy od sumy poziomów, liczy się tylko poprawa
export const celResetu = s => Math.floor(s.opcje.reduce((a, b) => a + b, 0) / (12 * D.MAX_OPCJA) * 500);
export const moznaReset = s => s.opcje.slice(0, 4).every(l => l >= 100) && celResetu(s) > s.bonusResetu;
export function resetOpcji(s) {
  if (!moznaReset(s)) return false;
  s.bonusResetu = celResetu(s); s.resety++; s.opcje.fill(0);
  s.opcje[0] = 1;
  return true;
}

// ---------- budynki ----------
export const kosztBudynku = (s, b) => D.BUDYNKI[b].koszt(s.budynki[b]);
export const czasBudynku = (s, b) => Math.round(D.BUDYNKI[b].czas(s.budynki[b]) * (1 - bonus(s, 'budowa')));
export const czesciBudynku = (s, b) => b === 'warsztat' ? D.czesciWarsztatu(s.budynki.warsztat) : {};
export const maCzesci = (s, potrzebne) => Object.entries(potrzebne).every(([i, n]) => s.czesci[i] >= n);
const zabierz = (s, potrzebne) => { for (const i in potrzebne) s.czesci[i] -= potrzebne[i]; };
export function ulepszBudynek(s, b, t) {
  if (s.budowy[b] || s.budynki[b] >= D.BUDYNKI[b].max || s.monety < kosztBudynku(s, b) || !maCzesci(s, czesciBudynku(s, b))) return false;
  s.monety -= kosztBudynku(s, b); zabierz(s, czesciBudynku(s, b));
  s.budowy[b] = { od: t, do: t + czasBudynku(s, b) * 1000 };
  return true;
}
// pominięcie czekania: 1 klucz za każde zaczęte 5 minut
export const kluczeZa = (koniec, t) => Math.max(1, Math.ceil((koniec - t) / 300e3));
const licznik = (s, co) => co === 'zlecenie' ? s.zlecenie : co === 'szkolenie' ? s.szkolenie : s.budowy[co];
export function pomin(s, co, t) {
  const x = licznik(s, co); if (!x || x.do <= t) return false;
  const k = kluczeZa(x.do, t); if (s.klucze < k) return false;
  s.klucze -= k; x.do = t; return true;
}

// ---------- sklep ----------
export const dostepnaCzesc = (s, i) => s.budynki.sklep >= i + 1;
export const cenaBezZnizki = (s, i) => D.CZESCI[i].cena * D.WZROST_CEN ** (s.budynki.warsztat - 1);
export const cenaCzesci = (s, i, ile = 1) => Math.round(cenaBezZnizki(s, i) * (1 - znizkaSklepu(s.budynki.sklep) / 100) * (1 - bonus(s, 'czesci'))) * ile;
export function kupCzesc(s, i, ile) {
  const c = cenaCzesci(s, i, ile);
  if (!dostepnaCzesc(s, i) || s.monety < c) return false;
  s.monety -= c; s.czesci[i] += ile; return true;
}

export const skrzynkaGotowa = (s, t) => s.dzis.skrzynki < D.SKRZYNKA_DZIENNIE && t >= s.skrzynkaOd;
export function otworzSkrzynke(s, typ, t) {
  const def = D.SKRZYNKI[typ];
  if (typ === 'podstawowa') { if (!skrzynkaGotowa(s, t)) return null; s.dzis.skrzynki++; s.skrzynkaOd = t + D.SKRZYNKA_PRZERWA; }
  else { if (s.klucze < def.klucze) return null; s.klucze -= def.klucze; }
  const n = { monety: 0, exp: 0, klucze: 0, n2o: 0, czesci: {} };
  const maxCz = Math.min(11, s.budynki.sklep); // najwyżej o jedną lepsza niż w sklepie
  const daj = (klasa, ile) => { // części z danej klasy, a gdy gracz jest za wcześnie, najlepsze dostępne
    const pula = D.CZESCI.map((c, i) => i).filter(i => D.CZESCI[i].klasa === klasa && i <= Math.max(maxCz, klasa * 3));
    for (let j = 0; j < ile; j++) { const i = pula[los(0, pula.length - 1)]; n.czesci[i] = (n.czesci[i] || 0) + 1; }
  };
  const ips = naSekunde(s), ep = bonus(s, 'epickie'), r = Math.random();
  if (typ === 'podstawowa') {
    n.monety = Math.max(50, ips * 300); n.exp = 20 + 2 * s.poziom; n.klucze = los(1, 2); daj(0, los(5, 10));
    if (r < 0.02 + ep) daj(2, 1); else if (r < 0.2 + ep) daj(1, 1);
  } else if (typ === 'zaawansowana') {
    n.monety = Math.max(1000, ips * 1800); n.exp = 60 + 6 * s.poziom; n.n2o = los(20, 40); daj(1, los(3, 6));
    if (r < 0.1 + ep) daj(2, los(1, 2));
  } else {
    n.monety = Math.max(10000, ips * 7200); n.exp = 200 + 20 * s.poziom; n.n2o = los(80, 150); daj(1, los(3, 6)); daj(2, los(2, 4));
    if (r < 0.25 + ep) daj(3, los(1, 2));
  }
  zarob(s, n.monety); dodajExp(s, n.exp); s.klucze += n.klucze; s.n2o += n.n2o;
  for (const i in n.czesci) s.czesci[i] += n.czesci[i];
  return n;
}

// ---------- garaż ----------
export function uzupelnijOferty(s) {
  const pula = D.ZLECENIA.map((z, i) => i).filter(i => D.ZLECENIA[i].garaz <= s.budynki.garaz);
  while (s.oferty.length < 3) {
    const nazwy = D.NAZWY_NAPRAW.filter(n => !s.oferty.some(o => o.nazwa === n));
    // pierwsza oferta zawsze krótka i bez części, żeby nigdy nie utknąć
    const latwa = !s.oferty.some(o => o.typ === 0), typ = latwa ? 0 : pula[los(0, pula.length - 1)], czesci = {};
    if (!latwa) czesci[los(0, Math.min(11, s.budynki.sklep - 1))] = los(1, 2 + Math.min(3, typ));
    s.oferty.push({ nazwa: nazwy[los(0, nazwy.length - 1)], typ, czesci, premia: 1 + los(0, 6) / 10, klucze: Math.random() < 0.15 + typ * 0.08 ? los(1, 1 + Math.ceil(typ / 2)) : 0 });
  }
}
export function nagrodaZlecenia(s, o) {
  const z = D.ZLECENIA[o.typ], g = s.budynki.garaz, czesci = Object.entries(o.czesci).reduce((a, [i, n]) => a + cenaBezZnizki(s, i) * n, 0);
  return {
    monety: Math.max(6 * g * g * z.energia, naSekunde(s) * z.czas) * o.premia * (1 + bonusGarazu(g) / 100) * (1 + bonus(s, 'garaz')) + czesci * 1.2, // zużyte części zwracają się z górką
    exp: Math.round(z.energia * 6 * (1 + bonusGarazu(g) / 100)), n2o: Math.round(z.energia * (1 + bonus(s, 'n2o'))), klucze: o.klucze,
  };
}
export function zacznijZlecenie(s, nr, t) {
  const o = s.oferty[nr], z = o && D.ZLECENIA[o.typ];
  if (!o || s.zlecenie || s.energia < z.energia || !maCzesci(s, o.czesci)) return false;
  if (s.energia >= D.ENERGIA_MAX) s.energiaOd = t;
  s.energia -= z.energia; zabierz(s, o.czesci);
  s.zlecenie = { ...o, od: t, do: t + z.czas * 1000 };
  s.oferty.splice(nr, 1); uzupelnijOferty(s);
  return true;
}
export function odbierzZlecenie(s, t) {
  if (!s.zlecenie || s.zlecenie.do > t) return null;
  const n = nagrodaZlecenia(s, s.zlecenie);
  zarob(s, n.monety); dodajExp(s, n.exp); s.n2o += n.n2o; s.klucze += n.klucze; s.wykonane++; s.zlecenie = null;
  return n;
}
export function noweOferty(s) { if (s.klucze < 1) return false; s.klucze--; s.oferty = []; uzupelnijOferty(s); return true; }
export function kupEnergie(s) {
  if (s.dzis.energia >= D.ENERGIA_ZAKUPY || s.klucze < D.ENERGIA_KLUCZE) return false;
  s.klucze -= D.ENERGIA_KLUCZE; s.energia += D.ENERGIA_PAKIET; s.dzis.energia++; return true;
}
export function wlaczNitro(s, t) {
  if (s.n2o < D.NITRO.koszt) return false;
  s.n2o -= D.NITRO.koszt; s.nitroDo = Math.max(t, s.nitroDo) + D.NITRO.czas; return true;
}

// ---------- pracownicy ----------
export const wybory = s => D.POZIOMY_WYBORU.filter(p => s.poziom >= p).length - s.pracownicy.filter(Boolean).length;
export function zatrudnij(s, i) { if (wybory(s) < 1 || s.pracownicy[i]) return false; s.pracownicy[i] = 1; return true; }
export function szkol(s, i, t) {
  const l = s.pracownicy[i], k = D.kosztPracownika(i, l);
  if (!l || l >= D.MAX_PRACOWNIK || s.szkolenie || s.n2o < k) return false;
  s.n2o -= k; s.szkolenie = { i, od: t, do: t + D.czasPracownika(l) * 1000 }; return true;
}

// ---------- osiągnięcia ----------
export const doOdebrania = s => D.OSIAGNIECIA.filter(o => !s.odebrane[o.id] && o.ile(s) >= o.cel);
export function odbierzOsiagniecie(s, id) {
  const o = doOdebrania(s).find(x => x.id === id); if (!o) return false;
  s.odebrane[id] = 1; s.klucze += o.klucze; return true;
}
