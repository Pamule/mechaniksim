// KONTA, ZAPIS W CHMURZE I RANKING (Firebase Auth + Realtime Database)
import { firebaseConfig } from '../firebase-config.js';

export const wlaczona = !!firebaseConfig.apiKey;
const R = 'mechaniksim'; // wszystko leży w tej jednej gałęzi bazy
export const sesja = Math.random().toString(36).slice(2) + Date.now().toString(36);
let A, B, auth, db, przesuniecie = 0;

export const teraz = () => Date.now() + przesuniecie; // czas serwera, gdy jest połączenie
export const uid = () => auth?.currentUser?.uid ?? null;
export const email = () => auth?.currentUser?.email ?? '';

export async function start(naKonto, naPolaczenie) {
  if (!wlaczona) return;
  const app = await import('../lib/firebase-app.js');
  [A, B] = await Promise.all([import('../lib/firebase-auth.js'), import('../lib/firebase-database.js')]);
  const a = app.initializeApp(firebaseConfig);
  auth = A.getAuth(a); auth.languageCode = 'pl'; db = B.getDatabase(a);
  const emu = window.__EMULATOR; // tylko do testów
  if (emu) { A.connectAuthEmulator(auth, emu.auth, { disableWarnings: true }); B.connectDatabaseEmulator(db, emu.host, emu.port); }
  B.onValue(B.ref(db, '.info/serverTimeOffset'), x => { przesuniecie = x.val() || 0; });
  B.onValue(B.ref(db, '.info/connected'), x => naPolaczenie(!!x.val()));
  A.onAuthStateChanged(auth, u => naKonto(u?.uid ?? null));
}

const zLimitem = (p, ms = 8000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('siec')), ms))]);
const ref = sciezka => B.ref(db, `${R}/${sciezka}`);

export const NICK = /^[\p{L}\d_ -]{3,16}$/u;
export const czyscNick = n => n.trim().replace(/\s+/g, ' ');
async function sprawdzNick(nick) {
  if (!NICK.test(nick)) throw new Error('nick-zly');
  const w = (await zLimitem(B.get(ref(`nicki/${nick.toLowerCase()}`)))).val();
  if (w && w !== uid()) throw new Error('nick-zajety');
}
export async function ustawNick(nick, stary) {
  nick = czyscNick(nick); await sprawdzNick(nick);
  const z = { [`zapisy/${uid()}/nick`]: nick }, n = nick.toLowerCase(), s = stary?.toLowerCase();
  if (s !== n) { z[`nicki/${n}`] = uid(); if (s) z[`nicki/${s}`] = null; }
  await zLimitem(B.update(ref(''), z));
  return nick;
}
export async function zaloz(mail, haslo, nick) {
  await sprawdzNick(czyscNick(nick));
  await A.createUserWithEmailAndPassword(auth, mail, haslo);
}
export const zaloguj = (mail, haslo) => A.signInWithEmailAndPassword(auth, mail, haslo);
export const wyloguj = () => A.signOut(auth);
export const resetHasla = mail => A.sendPasswordResetEmail(auth, mail);

export async function pobierz() {
  const w = (await zLimitem(B.get(ref(`zapisy/${uid()}`)))).val() || {};
  return { nick: w.nick || null, dane: w.dane ? JSON.parse(w.dane) : null };
}
// ta karta przejmuje konto, a poprzednie urządzenie dostaje sygnał i przestaje zapisywać
export async function przejmij(naUtrate) {
  const r = ref(`zapisy/${uid()}/sesja`);
  await zLimitem(B.set(r, sesja));
  return B.onValue(r, x => { if (x.val() && x.val() !== sesja) naUtrate(); }, () => {});
}
export const zapisz = s => B.update(ref(`zapisy/${uid()}`), { dane: JSON.stringify(s), czas: B.serverTimestamp() });

// ---------- rankingi ----------
// Tydzień trafia do jednej z 4 szufladek (nr % 4), więc wyniki zostają jeszcze 3 tygodnie po zakończeniu.
// k i z to numer tygodnia * miliard + liczba klientów albo zleceń: dzięki temu baza sortuje tylko bieżący tydzień.
const MLD = 1e9;
export async function opublikuj(s, nick, poziom) {
  const u = uid(), { nr, klienci, zlecenia } = s.tydz;
  const wynik = await Promise.allSettled([
    B.set(ref(`ranking/${u}`), { nick, avatar: s.avatar, poziom, zarobione: Math.floor(s.zarobione), klienci: s.klienci, ...s.budynki, czas: B.serverTimestamp() }),
    B.set(ref(`tygodnie/${nr % 4}/${u}`), { nr, nick, avatar: s.avatar, k: nr * MLD + Math.min(1e6, klienci), z: nr * MLD + Math.min(10080, zlecenia) }),
  ]);
  const zly = wynik.find(w => w.status === 'rejected'); if (zly) throw zly.reason;
}
const lista = x => { const l = []; x.forEach(d => { l.push({ uid: d.key, ...d.val() }); }); return l.reverse(); };
const pytanieTygodnia = (nr, pole, n) => B.query(ref(`tygodnie/${nr % 4}`), B.orderByChild(pole), B.startAt(nr * MLD + 1), B.limitToLast(n));
const zWynikiem = (l, nr, pole) => l.filter(x => x.nr === nr).map(x => ({ ...x, wynik: x[pole] - nr * MLD }));
// na żywo; zwracają funkcję, która kończy nasłuch
export const rankingOgolny = (cb, blad) => B.onValue(B.query(ref('ranking'), B.orderByChild('poziom'), B.limitToLast(50)),
  x => cb(lista(x).map(g => ({ ...g, wynik: Math.floor(g.poziom) }))), blad);
export const rankingTygodnia = (nr, pole, cb, blad) => B.onValue(pytanieTygodnia(nr, pole, 50), x => cb(zWynikiem(lista(x), nr, pole)), blad);
export const topTygodnia = async (nr, pole) => zWynikiem(lista(await zLimitem(B.get(pytanieTygodnia(nr, pole, 3)))), nr, pole);
export const gracz = async u => (await zLimitem(B.get(ref(`ranking/${u}`)))).val();

export function opisBledu(e) {
  const k = e?.code || e?.message || '';
  if (k.includes('nick-zly')) return 'Nick musi mieć od 3 do 16 znaków: litery, cyfry, spacja, _ lub -.';
  if (k.includes('nick-zajety')) return 'Ten nick jest już zajęty. Wybierz inny.';
  if (k.includes('email-already')) return 'Na ten adres jest już konto. Zaloguj się tym samym hasłem.';
  if (k.includes('invalid-email')) return 'Sprawdź adres e-mail, coś się w nim nie zgadza.';
  if (k.includes('weak-password')) return 'Hasło musi mieć co najmniej 6 znaków.';
  if (/invalid-credential|wrong-password|user-not-found/.test(k)) return 'Zły e-mail albo hasło.';
  if (k.includes('too-many')) return 'Za dużo prób. Odczekaj kilka minut.';
  if (k.includes('operation-not-allowed')) return 'W konsoli Firebase nie jest włączone logowanie e-mailem i hasłem.';
  if (k.includes('unauthorized-domain')) return 'Dodaj adres tej strony w Firebase: Authentication > Settings > Authorized domains.';
  if (/PERMISSION|permission/.test(k)) return 'Baza odrzuciła zapis. Sprawdź, czy opublikowane są reguły z pliku database.rules.json.';
  if (/siec|network/.test(k)) return 'Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.';
  return `Nie udało się (${k}).`;
}
