// EKRAN: rysowanie, przyciski, zapis
import * as D from './dane.js';
import * as G from './gra.js';
import * as C from './chmura.js';

const $ = q => document.querySelector(q);
const t = () => C.teraz();
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- liczby i czas ----------
const SKALE = [[1e36, 'sekst.'], [1e33, 'kwintyld'], [1e30, 'kwint.'], [1e27, 'kwadryld'], [1e24, 'kwadr.'], [1e21, 'tryld'], [1e18, 'tryl.'], [1e15, 'bld'], [1e12, 'bln'], [1e9, 'mld'], [1e6, 'mln'], [1e3, 'tys.']];
const nf = (x, d) => x.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d });
function ile(x) {
  if (x < 1e4) return nf(Math.floor(x * 10) / 10, x < 100 && x % 1 >= 0.1 ? 1 : 0);
  const [s, n] = SKALE.find(z => x >= z[0]), v = x / s;
  return `${nf(Math.floor(v * 100) / 100, v < 10 ? 2 : v < 100 ? 1 : 0)} ${n}`;
}
function czas(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), dni = Math.floor(s / 86400);
  if (dni) { const h = Math.floor(s % 86400 / 3600); return `${dni} ${dni === 1 ? 'dzień' : 'dni'}${h ? ` ${h} godz.` : ''}`; }
  const g = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
  return g ? `${g} godz.${m ? ` ${m} min` : ''}` : m ? `${m} min${r ? ` ${r} s` : ''}` : `${r} s`;
}
const odm = (n, a, b, c) => n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const klucze = n => `${n} ${odm(n, 'klucz', 'klucze', 'kluczy')}`;
const N = 'N₂O', n2o = x => `${ile(x)} ${N}`;
const razy = x => `x${nf(x, x < 10 && x % 1 ? 2 : x % 1 ? 1 : 0)}`, proc = x => `${nf(x, x && x < 10 ? 2 : x < 100 && x % 1 ? 1 : 0)}%`;
const monety = x => `${ile(x)} ${odm(x < 1e4 ? Math.floor(x) : 5, 'moneta', 'monety', 'monet')}`;

// ---------- stan ----------
let s, nick = null, konto = null; // konto = uid, gdy zapis idzie do chmury
let polka = 'sklep', ekran = 'warsztat', tryb = 1, polaczenie = false, stop = false, odczep = null, laduje = false;
const klucz = u => `mechaniksim.zapis.${u || 'gosc'}`;
const pamiec = {
  daj(u) { try { return JSON.parse(localStorage.getItem(klucz(u))); } catch { return null; } },
  zapisz(u, x) { try { localStorage.setItem(klucz(u), JSON.stringify(x)); } catch { /* pełna lub wyłączona pamięć */ } },
  usun(u) { try { localStorage.removeItem(klucz(u)); } catch { /* j.w. */ } },
};
const wczytajAlbo = x => x ? G.wczytaj(x, t()) : G.nowaGra(t());
let ostatniaChmura = 0, bladRankingu = false;
function zapisz(chmura) {
  if (stop || laduje) return;
  pamiec.zapisz(konto, s);
  if (konto && polaczenie && (chmura || Date.now() - ostatniaChmura > 30e3)) {
    ostatniaChmura = Date.now();
    C.zapisz(s).catch(e => dymek(C.opisBledu(e)));
    if (nick) C.opublikuj(s, nick, Math.floor((s.poziom + Math.min(0.9999, s.exp / D.expNaPoziom(s.poziom))) * 1e4) / 1e4)
      .catch(e => { if (!bladRankingu) dymek(`Ranking: ${C.opisBledu(e)}`); bladRankingu = true; });
  }
}

// ---------- drobiazgi ekranu ----------
function dymek(txt) {
  const d = document.createElement('div'); d.textContent = txt; $('#dymki').append(d);
  while ($('#dymki').children.length > 3) $('#dymki').firstChild.remove();
  setTimeout(() => d.remove(), 3200);
}
const okno = $('#okno');
let naZamkniecie = null, oknoStale = false;
function pokaz(html, { stale = false, koniec = null } = {}) {
  naZamkniecie?.(); naZamkniecie = koniec; oknoStale = stale;
  okno.innerHTML = html; if (!okno.open) okno.showModal(); okno.scrollTop = 0;
}
okno.addEventListener('cancel', e => { if (oknoStale) e.preventDefault(); });
okno.addEventListener('close', () => { naZamkniecie?.(); naZamkniecie = null; });
okno.addEventListener('click', e => { if (e.target === okno && !oknoStale) okno.close(); });
const zamknij = '<button class="guz drugi" data-a="zamknij">Zamknij</button>';

const guz = (a, tekst, wolno = true, kl = '', arg = '') => `<button class="guz ${kl}" data-a="${a}" data-b="${arg}" ${wolno ? '' : 'disabled'}>${tekst}</button>`;
const odlicz = x => `<span class="liczba" data-do="${x.do}"></span>`;
const pasekCzasu = x => `<div class="pasek zolty"><i data-od="${x.od}" data-do="${x.do}"></i></div>`;
const czesciHtml = potrz => `<div class="czesci">${Object.entries(potrz).map(([i, n]) =>
  `<span class="czesc ${s.czesci[i] < n ? 'brak' : ''}" title="${D.CZESCI[i].nazwa}"><img src="assets/czesc${+i + 1}.webp" alt="${D.CZESCI[i].nazwa}">${s.czesci[i]}/${n}</span>`).join('')}</div>`;
const guzPomin = (co, x) => { const k = G.kluczeZa(x.do, t()); return guz('pomin', `Pomiń za ${klucze(k)}`, s.klucze >= k, 'drugi', co); };

const chipy = l => `<ul class="wymagania" style="margin-bottom:10px">${l.map(([a, b, c]) => `<li class="${b >= c ? 'ok' : ''}"><span class="sr">${b >= c ? 'Spełnione: ' : 'Brakuje: '}</span>${a} <b class="liczba">${ile(Math.min(b, c))}/${ile(c)}</b></li>`).join('')}</ul>`;
const OPIS_BUD = {
  firma: l => `Wszystko +${G.bonusFirmy(l)}%`, warsztat: l => `${N} od klientów +${proc(Math.round(G.bonusWarsztatu(l) * 10) / 10)}`, garaz: l => `Monety ze zleceń ${razy(Math.round(G.mnoznikGarazu(l) * 100) / 100)}`,
  sklep: l => `Części tańsze o ${proc(Math.round(G.znizkaSklepu(l) * 100) / 100)}`, dom: l => `Praca bez Ciebie do ${czas(Math.round(D.limitOffline(l) / 60) * 60e3)}`,
};
function budynek(b) {
  const l = s.budynki[b], def = D.BUDYNKI[b], bud = s.budowy[b], glowa = `<div class="glowa"><h3>${def.nazwa}, poziom ${l}</h3><span class="cichy">${OPIS_BUD[b](l)}</span></div>`;
  if (l >= D.MAX_BUDYNEK) return `<section class="budynek">${glowa}<p class="cichy">Najwyższy poziom osiągnięty.</p></section>`;
  const progF = b === 'firma' && D.PROGI_FIRMY.find(p => p.poziom === l + 1);
  if (bud) return `<section class="budynek">${glowa}${pasekCzasu(bud)}<div class="rzad"><span>Ulepszanie: ${odlicz(bud)}</span>${guzPomin(b, bud)}</div></section>`;
  const cz = G.czesciBudynku(s, b), k = G.kosztBudynku(s, b), ok = G.maCzesci(s, cz), kolejka = G.wolnaKolejka(s, t()), sklad = b !== 'firma' || G.firmaGotowa(s);
  const nowe = b === 'sklep' ? D.CZESCI.find(c => c.sklep === l + 1)?.nazwa : progF ? progF.opis : null, nast = s.opcje.findIndex(x => !x);
  const po = nast > 0 && G.wymagania(s, nast).find(w => w.co === b && !w.ok);
  return `<section class="budynek">${glowa}<p class="cichy">Następny poziom: ${OPIS_BUD[b](l + 1).replace(/^[A-ZŚĆŻŹŁ](?=[a-ząćęłńóśźż])/, c => c.toLowerCase())}${nowe ? `, odblokowuje: ${nowe}` : ''}<br>Czas ulepszania: ${czas(G.czasBudynku(s, b) * 1000)}${po ? `<br>Opcja ${D.OPCJE[nast].nazwa} wymaga poziomu ${po.trzeba}` : ''}</p>
    ${b === 'firma' ? `<p>Najpierw podnieś cały skład na poziom ${l + 1}:</p>${chipy(G.wymaganiaFirmy(s).map(w => [NAZWA_WYM[w.co], w.jest, w.trzeba]))}` : ''}
    ${czesciHtml(cz)}<div style="height:8px"></div>
    ${guz('buduj', `${!sklad ? 'Najpierw ulepsz skład firmy' : !kolejka ? 'Kolejka ulepszania zajęta' : !ok ? 'Brakuje części' : 'Ulepsz'}<small>${monety(k)}</small>`, sklad && kolejka && ok && s.monety >= k, '', b)}</section>`;
}

// ---------- ekrany: każdy zwraca listę sekcji ----------
const MIEJSCA = { firma: 'Firma', warsztat: 'Warsztat', garaz: 'Garaż', sklep: 'Sklep', ekipa: 'Pracownicy', dom: 'Dom' };
const uwaga = {
  firma: () => G.wolnaKolejka(s, t()),
  warsztat: () => G.moznaReset(s) || s.opcje.some((l, i) => !l && s.opcje[i - 1] > 0 && G.moznaOdblokowac(s, i)),
  garaz: () => s.zlecenie ? s.zlecenie.do <= t() : s.energia >= D.ZLECENIE_MAX, sklep: () => G.skrzynkaGotowa(s, t()),
  ekipa: () => G.wybory(s) > 0, dom: () => G.doOdebrania(s).length > 0,
};
const NAZWA_WYM = { firma: 'Firma', szkolenia: 'Suma poziomów pracowników', warsztat: 'Warsztat', sklep: 'Sklep', garaz: 'Garaż', dom: 'Dom', mechanik: 'Poziom mechanika', ekipa: 'Pracownicy' };
const wymaganiaHtml = i => `<ul class="wymagania caly">${G.wymagania(s, i).map(w => `<li class="${w.ok ? 'ok' : ''}"><span class="sr">${w.ok ? 'Spełnione: ' : 'Brakuje: '}</span>${w.co === 'poprzednia' ? D.OPCJE[i - 1].nazwa : NAZWA_WYM[w.co]} <b class="liczba">${Math.min(w.jest, w.trzeba)}/${w.trzeba}</b></li>`).join('')}</ul>`;
const odblokowanieHtml = i => {
  const o = s.odblokowanie;
  if (o?.i === i) return `<div class="caly">${pasekCzasu(o)}<div class="rzad" style="margin-top:8px"><span>Odblokowanie: ${odlicz(o)}</span>${guzPomin('odblokowanie', o)}</div></div>`;
  return G.moznaOdblokowac(s, i) ? `<div class="caly rzad" style="margin-top:6px">${guz('odblokuj', `Odblokuj<small>${czas(D.CZAS_OPCJI[i] * 1000)}</small>`, true, 'zielony', i)}</div>` : '';
};
const kolejkaHtml = () => {
  const now = t(), akt = Object.entries(s.budowy), stala = s.kolejka2 === -1, dr = G.druga(s, now), wolne = (dr ? 2 : 1) - akt.length;
  return `<section class="budynek"><div class="glowa"><h3>Kolejka ulepszania</h3><span class="cichy">${dr ? '2 miejsca' : '1 miejsce'}</span></div>
    ${akt.map(([b, x]) => `<div style="margin-top:8px"><b>${D.BUDYNKI[b].nazwa}, poziom ${s.budynki[b] + 1}</b>${pasekCzasu(x)}<div class="rzad"><span>Zostało: ${odlicz(x)}</span>${guzPomin(b, x)}</div></div>`).join('')}
    ${wolne > 0 ? `<p>${akt.length ? 'Drugie miejsce jest wolne.' : 'Kolejka jest wolna. Wybierz, co ulepszyć.'}</p>` : ''}
    ${stala ? '<p class="cichy">Druga kolejka jest Twoja na stałe.</p>' : `<h3 style="margin-top:12px">Druga kolejka</h3><p class="cichy">${dr ? `Działa jeszcze: ${odlicz({ do: s.kolejka2 })}. Kolejny zakup dolicza dni.` : 'Pozwala ulepszać dwa budynki naraz.'}</p>
    <div class="kolejki">${D.KOLEJKI.map((k, i) => guz('kolejka', `${k.dni ? `${k.dni} dni` : 'Na stałe'}<small>${klucze(k.klucze)}</small>`, s.klucze >= k.klucze, 'drugi', i)).join('')}</div>`}</section>`;
};
const EKRANY = {
  firma: () => { const cel = s.budynki.firma + 1, wp = G.wymaganiaFirmy(s).at(-1); return [
    ['tyt', '<h1>Firma</h1>'],
    ['bud', budynek('firma')],
    ['kol', kolejkaHtml()],
    ['sklad', `<h2>Skład firmy</h2><div class="siatka">${D.SKLAD_FIRMY.map(b => { const l = s.budynki[b], x = s.budowy[b];
      return `<div class="karta" style="grid-template-columns:1fr auto"><div><h3>${D.BUDYNKI[b].nazwa}, poziom ${l}</h3><div class="cichy">${x ? `Ulepszanie: ${odlicz(x)}` : s.budynki.firma >= D.MAX_BUDYNEK ? OPIS_BUD[b](l) : l >= cel ? `Gotowe na Firmę ${cel}` : `Firma ${cel} wymaga poziomu ${cel}`}</div></div>${guz('idz', 'Otwórz', true, 'drugi', b)}</div>`; }).join('')}
      <div class="karta" style="grid-template-columns:1fr auto"><div><h3>Pracownicy, suma poziomów ${wp.jest}</h3><div class="cichy">${s.budynki.firma >= D.MAX_BUDYNEK || wp.ok ? `Gotowe${s.budynki.firma < D.MAX_BUDYNEK ? ` na Firmę ${cel}` : ''}` : `Firma ${cel} wymaga sumy ${wp.trzeba}`}</div></div>${guz('idz', 'Otwórz', true, 'drugi', 'ekipa')}</div></div>`],
    ['progi', `<section class="budynek"><h3>Nagrody za poziom Firmy</h3><p class="cichy">Każdy poziom daje +${D.BONUS_FIRMY}% do ${N}, monet i EXP. Dodatkowo:</p><dl class="staty">${D.PROGI_FIRMY.map(p => `<dt class="${s.budynki.firma >= p.poziom ? 'mam' : ''}">${p.opis}</dt><dd>${s.budynki.firma >= p.poziom ? 'masz' : `poziom ${p.poziom}`}</dd>`).join('')}</dl></section>`],
  ]; },
  warsztat: () => {
    const opcje = D.OPCJE.map((o, i) => {
      const l = s.opcje[i], brak = G.zamknieta(s, i);
      if (brak && !s.opcje[i - 1]) return ''; // pokazuj tylko najbliższą zamkniętą
      const n = G.ileKupic(s, i, tryb), k = G.kosztOpcji(i, l, n), prog = D.PROGI_X2.find(p => p > l);
      return `<div class="karta ${brak ? 'zamknieta' : ''}"><img src="assets/opcja${i + 1}.webp" alt=""><div><h3>${o.nazwa}</h3>
        ${brak ? `<div class="cichy">Da +${n2o(o.zysk * G.mnoznik(s))} za klienta. ${s.otwarte[i] ? 'Wymaga:' : `Odblokowanie trwa ${czas(D.CZAS_OPCJI[i] * 1000)}${G.spelnione(s, i) ? '.' : ', najpierw spełnij wymagania:'}`}</div>` : `<div class="cichy">${l ? `Poziom ${l}, +${n2o(G.zyskOpcji(i, l) * G.mnoznik(s))}` : `Da +${n2o(o.zysk * G.mnoznik(s))}`} za klienta</div>
        ${prog && l ? `<div class="cichy">x2 od poziomu ${prog}</div>` : ''}`}</div>
        ${brak ? wymaganiaHtml(i) + odblokowanieHtml(i) : l >= D.MAX_OPCJA ? '<b>MAX</b>' : guz('opcja', `+${n}<small>${n2o(k)}</small>`, s.n2o >= k, '', i)}</div>`;
    }).join('');
    const otw = G.odblokowane(s), nitroOn = s.nitroDo > t();
    return [
      ['kol', '<div class="warsztat"><div class="lewa"><h1 class="sr">Warsztat</h1><div data-s="scena"></div><div data-s="tempo"></div><div data-s="nitro"></div><div data-s="bud"></div></div><div><div data-s="tryb"></div><div data-s="opcje"></div><div data-s="reset"></div></div></div>'],
      ['scena', `<button class="scena" data-klik aria-label="Naprawiaj auto"><img src="assets/warsztat.webp" alt="" draggable="false"><div class="zlecony"><div><span id="knazwa"></span><span id="kzysk" class="liczba"></span></div><div class="pasek"><i id="kpasek"></i></div></div></button>`],
      ['tempo', `<p class="cichy" style="margin-top:8px">${G.tempo(s) ? `Ekipa kończy klienta sama w ${czas(G.czasKlienta(s) * 1000)}. Klikaniem przyspieszasz.` : 'Kup pierwszą opcję, a naprawy będą szły też bez klikania.'}</p>`],
      ['nitro', `<div class="rzad" style="margin-top:10px">${guz('nitro', nitroOn ? `Nitro x2 działa: ${odlicz({ do: s.nitroDo })}<small>Przedłuż za ${klucze(D.NITRO.klucze)}</small>` : `Włącz nitro: ${N} x2 przez 5 minut<small>${klucze(D.NITRO.klucze)}</small>`, s.klucze >= D.NITRO.klucze, nitroOn ? 'zielony' : 'drugi')}</div>`],
      ['bud', budynek('warsztat')],
      ['tryb', `<div class="tryb"><h2>Opcje warsztatu</h2><div class="wybor" role="group" aria-label="Ile poziomów kupować">${[1, 10, 'max'].map(m => `<button data-a="tryb" data-b="${m}" aria-pressed="${tryb === m}">${m === 'max' ? 'Max' : 'x' + m}</button>`).join('')}</div></div>`],
      ['opcje', `<div class="siatka">${opcje}</div>`],
      ['reset', `<section class="budynek"><h3>Reset warsztatu</h3><p class="cichy">Opcje i ${N} wracają do zera, a Ty dostajesz stały boost do zdobywania ${N}. Boosty z kolejnych resetów się sumują. Budynki, monety, części i pracownicy zostają.</p>
        <p>Masz boost <b>${razy(s.boost)}</b>, ten reset doda <b>${razy(G.zyskResetu(s))}</b></p>
        <ul class="wymagania" style="margin-bottom:10px">${[[`Zebrane ${N}`, s.n2oRun, D.RESET_N2O], ['Odblokowane opcje', otw, D.RESET_OPCJE]].map(([a, b, c]) => `<li class="${b >= c ? 'ok' : ''}"><span class="sr">${b >= c ? 'Spełnione: ' : 'Brakuje: '}</span>${a} <b class="liczba">${ile(b)}/${ile(c)}</b></li>`).join('')}</ul>${guz('reset', 'Zresetuj warsztat', G.moznaReset(s), 'grozny')}</section>`],
    ];
  },
  garaz: () => {
    const ce = G.cenaEnergii(s), zostalo = D.CENY_ENERGII.length - s.dzis.energia;
    const z = s.zlecenie, nagr = o => { const n = o.nagroda || G.nagrodaZlecenia(s, o); return `${monety(n.monety)}, ${ile(n.exp)} EXP${n.klucze ? `, ${klucze(n.klucze)}` : ''}`; };
    return [
      ['tyt', '<h1>Garaż</h1>'],
      ['bud', budynek('garaz')],
      ['en', `<section class="budynek"><div class="glowa"><h3>Energia ${s.energia}/${G.energiaMax(s)}</h3><span class="cichy">O północy wraca do ${G.energiaMax(s)}</span></div><div class="pasek zolty"><i style="width:${Math.min(100, s.energia / G.energiaMax(s) * 100)}%"></i></div>
        ${guz('energia', ce ? `Dodaj ${D.ENERGIA_PAKIET} energii za ${klucze(ce)}<small>Dziś zostało: ${zostalo} z ${D.CENY_ENERGII.length}</small>` : 'Wykorzystane na dziś, wróć jutro', !!ce && s.klucze >= ce, 'drugi')}</section>`],
      ['akt', !z ? '' : `<section class="budynek" style="background:var(--blat2)"><h3>${z.nazwa}</h3><p class="cichy">${nagr(z)}</p>${pasekCzasu(z)}<div class="rzad">${z.do <= t() ? guz('odbierz', 'Odbierz nagrodę', true, 'zielony') : `<span>Zostało: ${odlicz(z)}</span>${guzPomin('zlecenie', z)}`}</div></section>`],
      ['of', `<div class="tryb"><h2>Zlecenia</h2>${guz('oferty', 'Wymień za 1 klucz', s.klucze > 0, 'drugi')}</div><div class="siatka">${s.oferty.map((o, i) => { const en = s.energia >= o.min;
        return `<div class="karta" style="grid-template-columns:1fr auto"><div><h3>${o.nazwa}</h3><div class="cichy">${czas(G.czasZlecenia(s, o) * 1000)}, ${o.min} ${odm(o.min, 'punkt', 'punkty', 'punktów')} energii</div><div class="cichy">${nagr(o)}</div><div class="cichy">Szansa na część: ${Math.round(D.szansaCzesci(o.min) * 100)}%</div></div>
        ${guz('zlecenie', z ? 'Garaż zajęty' : !en ? 'Za mało energii' : 'Zacznij', !z && en, '', i)}</div>`; }).join('')}</div>`],
    ];
  },
  sklep: () => { const cz = polka === 'sklep'; return [
    ['tyt', '<h1>Sklep</h1>'],
    ['zak', `<div class="wybor polki" role="group" aria-label="Dział sklepu">${[['sklep', 'Sklep'], ['skrzynki', 'Skrzynki']].map(([k, n]) => `<button data-a="polka" data-b="${k}" aria-pressed="${polka === k}">${n}${k === 'skrzynki' && !(polka === k) && G.skrzynkaGotowa(s, t()) ? '<i class="znak"></i><span class="sr"> (darmowa czeka)</span>' : ''}</button>`).join('')}</div>`],
    ['baner', !cz ? '' : '<img class="baner" src="assets/sklep.webp" alt="Sprzedawca za ladą sklepu z częściami">'],
    ['skrz', cz ? '' : `<div class="siatka">${Object.entries(D.SKRZYNKI).map(([id, k]) => { const wolna = G.skrzynkaGotowa(s, t()), zost = G.skrzynkiDziennie(s) - s.dzis.skrzynki;
      return `<div class="karta" style="grid-template-columns:1fr auto"><div><h3>${k.nazwa}</h3><div class="cichy">${k.opis}</div></div>${id === 'podstawowa'
        ? guz('skrzynka', wolna ? `Otwórz<small>Dziś zostało: ${zost}</small>` : zost ? `Za ${odlicz({ do: s.skrzynkaOd })}` : 'Wróć jutro', wolna, 'zielony', id)
        : guz('skrzynka', `Otwórz<small>${klucze(k.klucze)}</small>`, s.klucze >= k.klucze, '', id)}</div>`; }).join('')}</div>`],
    ['bud', cz ? budynek('sklep') : ''],
    ['cz', !cz ? '' : `<div class="tryb"><h2>Części</h2><div class="wybor" role="group" aria-label="Ile sztuk kupować">${[1, 10].map(m => `<button data-a="tryb" data-b="${m}" aria-pressed="${(tryb === 'max' ? 10 : tryb) === m}">x${m}</button>`).join('')}</div></div>
      <p class="cichy">Potrzebujesz ich do ulepszania wszystkich budynków. Trafiają się też w zleceniach i skrzynkach. Części drożeją z każdym poziomem warsztatu, a sklep daje zniżkę.</p>
      ${D.KLASY.map((nazwa, kl) => `<h3 class="klasa k${kl}">${nazwa}</h3><div class="siatka">${D.CZESCI.map((c, i) => { if (c.klasa !== kl) return ''; const n = tryb === 1 ? 1 : 10, k = G.cenaCzesci(s, i, n), ok = G.dostepnaCzesc(s, i);
        return `<div class="karta k${kl} ${ok ? '' : 'zamknieta'}"><img src="assets/czesc${i + 1}.webp" alt=""><div><h3>${c.nazwa}</h3><div class="cichy">Masz ${s.czesci[i]}</div>${ok ? '' : `<div class="cichy">Wymaga: sklep ${c.sklep} poziom</div>`}</div>${ok ? guz('czesc', `+${n}<small>${ile(k)}</small>`, s.monety >= k, '', i) : ''}${G.moznaLaczyc(s, i) ? `<div class="caly rzad" style="margin-top:6px">${guz('polacz', `Połącz ${D.LACZENIE} w 1: ${D.CZESCI[i + 1].nazwa}`, true, 'drugi', i)}</div>` : ''}</div>`; }).join('')}</div>`).join('')}`],
  ]; },
  ekipa: () => {
    const w = G.wybory(s), nast = D.POZIOMY_WYBORU[s.pracownicy.filter(Boolean).length];
    const wartosc = (i, l) => D.OPIS_BONUSU[D.PRACOWNICY[i].typ].replace('%', proc(Math.round(G.bonusZBoostem(s, i, l) * 100) / 100)), be = G.boostEkipy(s);
    return [
      ['ekipa', `<h1>Pracownicy</h1><p class="cichy" style="margin:8px 0 12px">${w > 0 ? `Możesz teraz zatrudnić ${w} ${odm(w, 'osobę', 'osoby', 'osób')}. ` : nast ? `Następny wybór na ${nast} poziomie mechanika.` : 'Masz pełną ekipę.'} Szkolenie kosztuje monety z garażu.</p>
        <section class="budynek" style="margin:0 0 12px"><h3>Kiedy dochodzi nowy pracownik</h3><p class="cichy">Na każdym z tych poziomów mechanika zatrudniasz jedną osobę. Kogo, decydujesz sam: kolejność jest dowolna, więc każdy może rozwijać warsztat po swojemu.</p><ul class="wymagania progi">${D.POZIOMY_WYBORU.map(p => `<li class="${s.poziom >= p ? 'ok' : ''}"><span class="sr">${s.poziom >= p ? 'Osiągnięty: ' : 'Przed Tobą: '}</span><b class="liczba">${p}</b></li>`).join('')}</ul></section>
        <section class="budynek" style="margin:0 0 12px"><h3>Boost od ${N}: +${proc(be)}</h3><p class="cichy" style="margin-bottom:0">${be ? `Tyle silniejsze są bonusy wszystkich pracowników. Im więcej ${N} na koncie, tym większy boost.` : `Zbierz ${n2o(D.BOOST_OD)} w warsztacie, żeby wzmocnić bonusy wszystkich pracowników.`}</p></section>
        <div class="ekipa">${D.PRACOWNICY.map((p, i) => { const l = s.pracownicy[i], sz = s.szkolenie?.i === i, k = D.kosztPracownika(i, l);
          return `<div class="osoba ${l ? '' : 'brak'}"><img src="assets/pracownik${i + 1}.webp" alt=""><div><h3>${p.rola}${l ? `, ${l}` : ''}</h3><div class="cichy">${wartosc(i, l || 1)}</div>
          ${!l ? guz('zatrudnij', w > 0 ? 'Zatrudnij' : 'Zablokowany', w > 0, 'zielony', i) : l >= D.MAX_PRACOWNIK ? '<b>MAX</b>' : sz ? `<span>${odlicz(s.szkolenie)}</span>${guzPomin('szkolenie', s.szkolenie)}` : guz('szkol', `Szkol do ${l + 1}<small>${ile(k)} monet, ${czas(D.czasPracownika(l) * 1000)}</small>`, !s.szkolenie && s.monety >= k, '', i)}</div></div>`; }).join('')}</div>`],
    ];
  },
  dom: () => {
    return [
      ['tyt', '<h1>Dom</h1>'],
      ['prof', `<section class="budynek"><div class="karta" style="border:0;padding:0;grid-template-columns:64px 1fr"><img src="assets/pracownik${s.avatar + 1}.webp" alt=""><div><h3>${esc(nick || 'Gość')}</h3><div class="cichy">${G.ranga(s.poziom)}, poziom mechanika ${s.poziom}</div><div class="cichy">${konto ? (polaczenie ? 'Zapis w chmurze działa' : 'Brak połączenia, zapis czeka na urządzeniu') : 'Zapis tylko w tej przeglądarce'}</div></div></div>
        <div class="rzad" style="margin-top:10px">${C.wlaczona ? guz('ranking', 'Ranking') : ''}${guz('avatar', 'Zmień avatar', true, 'drugi')}${konto ? guz('konto', 'Konto', true, 'drugi') : ''}${guz('staty', 'Statystyki', true, 'drugi')}</div></section>`],
      ['konto', !C.wlaczona || konto ? '' : `<section class="budynek"><h3>Grasz jako gość</h3><p class="cichy">Zapis jest tylko w tej przeglądarce. Z kontem zagrasz na każdym urządzeniu i trafisz do rankingu.</p>${guz('konto', 'Załóż konto lub zaloguj się')}</section>`],
      ['bud', budynek('dom')],
      ['os', `<h2>Osiągnięcia</h2><div class="siatka">${D.OSIAGNIECIA.map(o => { const n = Math.min(o.cel, o.ile(s)), ma = s.odebrane[o.id];
        return `<div class="osiag ${ma ? 'ma' : ''}"><div><h3>${o.nazwa}</h3><div class="cichy">${o.opis}</div></div>${ma ? '<b>Odebrane</b>' : guz('osiag', klucze(o.klucze), n >= o.cel, 'zielony', o.id)}${ma ? '' : `<div class="pasek"><i style="width:${n / o.cel * 100}%"></i></div>`}</div>`; }).join('')}</div>`],
      ['nowa', `<div class="rzad" style="margin-top:24px">${guz('nowa', 'Zacznij grę od nowa', true, 'drugi')}</div>`],
    ];
  },
};

// ---------- rysowanie: podmieniamy tylko sekcje, które się zmieniły ----------
let palec = false, bylo = {}, bylEkran = null, byloMenu = '';
function rysuj(wymus) {
  if (palec && !wymus) return;
  const e = $('#ekran');
  if (bylEkran !== ekran) { e.innerHTML = ''; bylo = {}; bylEkran = ekran; }
  for (const [k, html] of EKRANY[ekran]()) {
    if (bylo[k] === html) continue;
    let el = e.querySelector(`[data-s="${k}"]`);
    if (!el) { el = document.createElement('div'); el.dataset.s = k; e.append(el); }
    const f = el.contains(document.activeElement) ? document.activeElement.dataset : null, fa = f?.a, fb = f?.b;
    el.innerHTML = html; bylo[k] = html;
    if (fa) el.querySelector(`[data-a="${fa}"][data-b="${fb}"]`)?.focus({ preventScroll: true });
  }
  const m = Object.entries(MIEJSCA).map(([k, n]) => `<button data-a="idz" data-b="${k}" ${k === ekran ? 'aria-current="page"' : ''}>${n}${k !== ekran && uwaga[k]() ? '<i class="znak"></i><span class="sr"> (coś czeka)</span>' : ''}</button>`).join('');
  if (m !== byloMenu) $('#menu').innerHTML = byloMenu = m;
  zywe();
}
$('#gora').innerHTML = `<button class="ja" data-a="idz" data-b="dom" aria-label="Twój profil"><img id="g-av" alt=""></button>
  <div><div class="kasa liczba" id="g-kasa"></div><div class="zasoby liczba"><span>${N} <b id="g-n2"></b></span><span>Klucze <b id="g-kl"></b></span><span>Energia <b id="g-en"></b></span></div></div>
  <button class="guz drugi" data-a="ranking" id="g-rank">Ranking</button>
  <div class="lvl"><span id="g-nick"></span><b id="g-lvl"></b><div class="pasek exp"><i id="g-exp"></i><span class="liczba" id="g-exptxt"></span></div></div>`;
$('#g-rank').hidden = !C.wlaczona;
const pisz = (id, x) => { const e = document.getElementById(id); if (e && e.textContent !== x) e.textContent = x; };
function zywe() { // to, co zmienia się kilka razy na sekundę
  const now = t();
  pisz('g-kasa', monety(s.monety)); pisz('g-kl', String(s.klucze)); pisz('g-n2', ile(s.n2o)); pisz('g-en', String(s.energia));
  const cel = D.expNaPoziom(s.poziom), pr = s.exp / cel * 100;
  pisz('g-nick', nick || 'Gość'); pisz('g-lvl', `Poziom ${s.poziom}`); $('#g-exp').style.width = `${pr}%`;
  pisz('g-exptxt', `${Math.floor(s.exp)}/${cel} EXP, ${nf(Math.floor(pr * 100) / 100, 2)}%`);
  const av = `assets/pracownik${s.avatar + 1}.webp`; if ($('#g-av').getAttribute('src') !== av) $('#g-av').src = av;
  if ($('#kpasek')) { pisz('knazwa', s.klikniecia < 5 ? 'Klikaj auto, żeby je naprawić' : s.klient.nazwa); pisz('kzysk', `+${n2o(G.zaKlienta(s, now))} za klienta`); $('#kpasek').style.width = `${Math.min(100, s.klient.praca / D.pracaKlienta(s.poziom) * 100)}%`; }
  document.querySelectorAll('span[data-do]').forEach(e => { const x = czas(e.dataset.do - now); if (e.textContent !== x) e.textContent = x; });
  document.querySelectorAll('i[data-do]').forEach(e => { const { od, do: d } = e.dataset; e.style.width = `${Math.min(100, Math.max(0, (now - od) / (d - od) * 100))}%`; });
}

function wzlot(x, y, txt, duzy) {
  const sc = $('.scena'); if (!sc || sc.querySelectorAll('.wzlot').length > 14) return;
  const w = document.createElement('span'); w.className = `wzlot${duzy ? ' duzy' : ''}`; w.textContent = txt;
  w.style.left = `${Math.max(4, Math.min(x, sc.clientWidth - (duzy ? 260 : 80)))}px`; w.style.top = `${y}px`;
  sc.append(w); setTimeout(() => w.remove(), duzy ? 1300 : 800);
}
function klikniecie(x, y) {
  if (stop) return;
  const r = G.klik(s, t()); if (!r) return;
  wzlot(x - 20 + Math.random() * 30, y - 30, `+${nf(G.silaKliku(s) / D.pracaKlienta(s.poziom) * 100, 0)}%`);
  gotowyKlient(r.klient); zywe();
}
function gotowyKlient(k) {
  if (!k) return;
  wzlot(16, 70, `+${n2o(k.zysk)}, +${ile(k.exp)} EXP`, true);
}
document.addEventListener('pointerdown', e => {
  palec = true;
  const sc = e.target.closest?.('[data-klik]');
  if (sc && e.button === 0) { const r = sc.getBoundingClientRect(); klikniecie(e.clientX - r.left, e.clientY - r.top); }
});
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => setTimeout(() => { palec = false; }, 0));
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-klik]')) e.preventDefault(); });

// ---------- przyciski ----------
const nagrodaHtml = n => `<ul class="lista">${[['EXP', ile(n.exp)], n.energia && ['Energia', n.energia], n.klucze && ['Klucze', n.klucze]].filter(Boolean).map(([a, b]) => `<li style="grid-template-columns:1fr auto;padding:8px 12px"><span style="text-align:left">${a}</span><span>+${b}</span></li>`).join('')}
  ${Object.entries(n.czesci || {}).map(([i, x]) => `<li style="grid-template-columns:36px 1fr auto"><img src="assets/czesc${+i + 1}.webp" alt=""><span style="text-align:left">${D.CZESCI[i].nazwa}</span><span>+${x}</span></li>`).join('')}</ul>`;
const AKCJE = {
  zamknij: () => okno.close(),
  idz: b => { ekran = b; okno.open && okno.close(); rysuj(true); scrollTo(0, 0); },
  polka: b => { polka = b; },
  tryb: b => { tryb = b === 'max' ? b : +b; },
  odblokuj: b => G.odblokuj(s, +b, t()),
  opcja: b => G.kupOpcje(s, +b, tryb),
  buduj: b => G.ulepszBudynek(s, b, t()),
  pomin: b => { if (G.pomin(s, b, t())) tik(); },
  nitro: () => G.wlaczNitro(s, t()),
  polacz: b => G.polacz(s, +b),
  kolejka: b => { const k = D.KOLEJKI[b]; pokaz(`<h2>Druga kolejka</h2><p>Kupujesz drugą kolejkę ${k.dni ? `na ${k.dni} dni` : 'na stałe'} za ${klucze(k.klucze)}. Masz ${klucze(s.klucze)}.</p><div class="rzad">${guz('kolejkaTak', `Kup za ${klucze(k.klucze)}`, s.klucze >= k.klucze, '', b)}${zamknij}</div>`); },
  kolejkaTak: b => { okno.close(); if (G.kupKolejke(s, +b, t())) { dymek('Druga kolejka działa'); zapisz(true); } },
  czesc: b => G.kupCzesc(s, +b, tryb === 1 ? 1 : 10),
  energia: () => G.kupEnergie(s),
  oferty: () => G.noweOferty(s),
  zlecenie: b => G.zacznijZlecenie(s, +b, t()),
  odbierz: () => { const n = G.odbierzZlecenie(s, t()); if (n) dymek(`+${monety(n.monety)}, +${ile(n.exp)} EXP${n.klucze ? `, +${klucze(n.klucze)}` : ''}`); for (const i in n?.czesci) dymek(`Część ze zlecenia: ${D.CZESCI[i].nazwa}, ${n.czesci[i]} szt.`); },
  skrzynka: b => { const n = G.otworzSkrzynke(s, b, t()); if (n) pokaz(`<h2>${D.SKRZYNKI[b].nazwa}</h2>${nagrodaHtml(n)}<div class="rzad"><button class="guz" data-a="zamknij">Zabierz</button></div>`); },
  zatrudnij: b => G.zatrudnij(s, +b),
  szkol: b => G.szkol(s, +b, t()),
  osiag: b => { if (G.odbierzOsiagniecie(s, b)) dymek(`+${klucze(D.OSIAGNIECIA.find(o => o.id === b).klucze)}`); },
  reset: () => pokaz(`<h2>Zresetować warsztat?</h2><p>Wszystkie opcje i ${n2o(s.n2o)} przepadną, a boost pracowników spadnie do zera.</p><p>Boost do zdobywania ${N} wzrośnie z <b>${razy(s.boost)}</b> do <b>${razy(Math.round((s.boost + G.zyskResetu(s)) * 100) / 100)}</b> na stałe.</p><div class="rzad">${guz('resetTak', 'Zresetuj warsztat', true, 'grozny')}${zamknij}</div>`),
  resetTak: () => { okno.close(); if (G.resetWarsztatu(s)) { dymek(`Boost do ${N}: ${razy(s.boost)}`); zapisz(true); } },
  nowa: () => pokaz(`<h2>Zacząć od nowa?</h2><p>To usunie cały postęp${konto ? ', także w chmurze i w rankingu' : ''}. Nie da się tego cofnąć.</p><div class="rzad">${guz('nowaTak', 'Usuń postęp i zacznij', true, 'grozny')}${zamknij}</div>`),
  nowaTak: () => { okno.close(); s = G.nowaGra(t()); zapisz(true); AKCJE.idz('warsztat'); },
  avatar: () => pokaz(`<h2>Avatar</h2><p class="cichy">Do wyboru masz siebie i zatrudnione osoby.</p><div class="awatary">${D.PRACOWNICY.map((p, i) => `<button data-a="avatarUstaw" data-b="${i}" aria-label="${p.rola}" aria-pressed="${s.avatar === i}" ${i === 0 || s.pracownicy[i] ? '' : 'disabled'}><img src="assets/pracownik${i + 1}.webp" alt=""></button>`).join('')}</div><div class="rzad">${zamknij}</div>`),
  avatarUstaw: b => { s.avatar = +b; okno.close(); zapisz(true); },
  staty: () => pokaz(`<h2>Statystyki</h2><dl class="staty">${[[`${N} za klienta`, ile(G.zaKlienta(s, t()))], ['Czas naprawy bez klikania', G.tempo(s) ? czas(G.czasKlienta(s) * 1000) : 'brak'], ['Monety łącznie', ile(s.zarobione)], [`${N} łącznie`, ile(s.n2oRazem)], ['Naprawieni klienci', ile(s.klienci)], ['Gwiazdki od klientów', ile(s.gwiazdki)], ['Kliknięcia', ile(s.klikniecia)], ['Zlecenia w garażu', ile(s.wykonane)], ['Klienci w tym tygodniu', ile(s.tydz.klienci)], ['Zlecenia w tym tygodniu', ile(s.tydz.zlecenia)], ['Resety warsztatu', s.resety], [`Boost do ${N}`, razy(s.boost)]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><div class="rzad">${zamknij}</div>`),
  ranking: () => pokazRanking('ogolny'),
  rankingPole: b => pokazRanking(b),
  gracz: b => pokazGracza(b),
  konto: () => konto ? pokaz(`<h2>Konto</h2><p>${esc(nick || '')}<br><span class="cichy">${esc(C.email())}</span></p><form data-f="nick"><label>Nowy nick<input name="nick" maxlength="16" value="${esc(nick || '')}" autocomplete="nickname" required></label><p class="blad" role="alert"></p><div class="rzad"><button class="guz">Zmień nick</button></div></form><div class="rzad">${guz('wyloguj', 'Wyloguj się', true, 'drugi')}${zamknij}</div>`) : oknoLogowania('zaloz'),
  formularz: b => oknoLogowania(b),
  wyloguj: async () => { zapisz(true); okno.close(); await C.wyloguj(); },
  graj: () => location.reload(),
  zapisWybor: b => wyborZapisu?.(b),
};
document.addEventListener('click', e => {
  const sc = e.target.closest('[data-klik]');
  if (sc && e.detail === 0) return klikniecie(sc.clientWidth / 2, sc.clientHeight / 2); // Enter lub spacja
  const g = e.target.closest('[data-a]'); if (!g || g.disabled) return;
  if (stop && g.dataset.a !== 'graj') return;
  AKCJE[g.dataset.a]?.(g.dataset.b); rysuj(true);
});

// ---------- konto i ranking ----------
function oknoLogowania(jaki) {
  const mail = '<label>E-mail<input name="mail" type="email" autocomplete="email" required></label>', h = a => `<label>Hasło<input name="haslo" type="password" minlength="6" autocomplete="${a}" required></label>`;
  const T = {
    zaloz: ['Załóż konto', '<label>Nick<input name="nick" maxlength="16" autocomplete="nickname" required></label>' + mail + h('new-password'), 'Załóż konto', [['zaloguj', 'Mam już konto']], 'Twój dotychczasowy postęp przejdzie na konto.'],
    zaloguj: ['Zaloguj się', mail + h('current-password'), 'Zaloguj się', [['zaloz', 'Załóż konto'], ['haslo', 'Nie pamiętam hasła']], ''],
    haslo: ['Nowe hasło', mail, 'Wyślij link', [['zaloguj', 'Wróć']], 'Wyślemy link do ustawienia nowego hasła.'],
    pierwszyNick: ['Wybierz nick', '<label>Nick<input name="nick" maxlength="16" autocomplete="nickname" required></label>', 'Zapisz nick', [], 'Pod tym nickiem zobaczą Cię inni w rankingu.'],
  }[jaki];
  pokaz(`<h2>${T[0]}</h2>${T[4] ? `<p class="cichy">${T[4]}</p>` : ''}<form data-f="${jaki}">${T[1]}<p class="blad" role="alert"></p><div class="rzad"><button class="guz">${T[2]}</button></div></form><div class="rzad">${T[3].map(([b, x]) => guz('formularz', x, true, 'drugi', b)).join('')}${zamknij}</div>`);
}
let nickPoZalozeniu = null;
const FORMY = {
  zaloz: async d => { nickPoZalozeniu = C.czyscNick(d.nick); try { await C.zaloz(d.mail.trim(), d.haslo, d.nick); } catch (e) { nickPoZalozeniu = null; throw e; } okno.close(); },
  zaloguj: async d => { await C.zaloguj(d.mail.trim(), d.haslo); okno.close(); },
  haslo: async d => { await C.resetHasla(d.mail.trim()); okno.close(); dymek('Link wysłany, sprawdź pocztę (także spam)'); },
  nick: async d => { nick = await C.ustawNick(d.nick, nick); okno.close(); dymek('Nick zmieniony'); zapisz(true); },
  pierwszyNick: async d => { nick = await C.ustawNick(d.nick, null); okno.close(); zapisz(true); },
};
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, g = f.querySelector('button'), b = f.querySelector('.blad');
  g.disabled = true; b.textContent = '';
  try { await FORMY[f.dataset.f](Object.fromEntries(new FormData(f))); rysuj(true); }
  catch (x) { b.textContent = C.opisBledu(x); }
  g.disabled = false;
});
let ostatniRanking = 'ogolny';
const TYG = { k: 'Klienci', z: 'Zlecenia' };
const zakladki = (l, akt) => `<div class="wybor" style="width:fit-content;margin-bottom:10px">${l.map(([k, n, on]) => `<button data-a="rankingPole" data-b="${k}" aria-pressed="${on ?? k === akt}">${n}</button>`).join('')}</div>`;
const awatar = x => `<img src="assets/pracownik${Math.min(11, Math.max(0, x.avatar | 0)) + 1}.webp" alt="">`;
function pokazRanking(co) { // 'ogolny', 'k' albo 'z'
  if (!C.wlaczona) return;
  ostatniRanking = co; if (konto) zapisz(true);
  const tyg = co !== 'ogolny', nr = D.nrTygodnia(t());
  let koniec = null;
  pokaz(`<h2>Ranking</h2>${zakladki([['ogolny', 'Ogólny', !tyg], ['k', 'Tygodniowy', tyg]])}
    ${tyg ? `${zakladki(Object.entries(TYG), co)}<p class="cichy">Do końca: ${odlicz({ do: D.koniecTygodnia(nr) })}. Pierwsza trójka w każdej kategorii dostaje ${D.NAGRODY_TOP.slice(0, 2).join(', ')} i ${klucze(D.NAGRODY_TOP[2])}.</p>` : '<p class="cichy">Liczy się poziom mechanika. Dotknij gracza, żeby zobaczyć jego budynki.</p>'}
    <div id="rlista"><p class="cichy">Wczytuję…</p></div>${konto ? '' : '<p class="cichy">Zaloguj się, żeby trafić na listę.</p>'}<div class="rzad">${zamknij}</div>`, { koniec: () => koniec?.() });
  zywe();
  const naListe = l => { const r = $('#rlista'); if (r) r.innerHTML = !l.length ? `<p>${tyg ? 'W tym tygodniu nikt jeszcze nie ma wyniku.' : 'Nikogo tu jeszcze nie ma.'} Zajmij pierwsze miejsce.</p>`
    : `<ol class="lista">${l.map((x, i) => `<li class="${x.uid === konto ? 'moj' : ''}"><button data-a="gracz" data-b="${esc(x.uid)}"><span>${i + 1}</span>${awatar(x)}<span>${esc(x.nick)}${tyg && i < 3 ? `<small>${klucze(D.NAGRODY_TOP[i])}</small>` : ''}</span><span class="liczba">${ile(x.wynik)}</span></button></li>`).join('')}</ol>`; };
  const blad = e => { const r = $('#rlista'); if (r) r.innerHTML = `<p class="blad">${esc(C.opisBledu(e))}</p>`; };
  try { koniec = tyg ? C.rankingTygodnia(nr, co, naListe, blad) : C.rankingOgolny(naListe, blad); }
  catch { $('#rlista').innerHTML = '<p class="blad">Ranking jeszcze się ładuje. Spróbuj za chwilę.</p>'; }
}
async function pokazGracza(u) {
  const wroc = `<div class="rzad">${guz('rankingPole', 'Wróć do rankingu', true, 'drugi', ostatniRanking)}${zamknij}</div>`;
  pokaz(`<h2>Gracz</h2><div id="gracz"><p class="cichy">Wczytuję…</p></div>${wroc}`);
  let html;
  try {
    const g = await C.gracz(u);
    html = !g ? '<p>Ten gracz nie ma jeszcze wpisu w rankingu ogólnym.</p>' : `<div class="karta" style="grid-template-columns:64px 1fr;margin-bottom:12px">${awatar(g)}<div><h3>${esc(g.nick)}</h3><div class="cichy">${G.ranga(Math.floor(g.poziom))}, poziom mechanika ${Math.floor(g.poziom)}</div></div></div>
      <dl class="staty">${Object.entries(D.BUDYNKI).map(([b, d]) => `<dt>${d.nazwa}</dt><dd>${g[b] ? `poziom ${+g[b]}` : 'brak danych'}</dd>`).join('')}</dl>`;
  } catch (e) { html = `<p class="blad">${esc(C.opisBledu(e))}</p>`; }
  const r = $('#gracz'); if (r) r.innerHTML = html;
}
// nagrody za zakończone tygodnie: sprawdzane po wejściu na konto i po zmianie tygodnia
let sprawdzam = false, nastepnaProba = 0;
async function sprawdzNagrody() {
  const nr = D.nrTygodnia(t());
  if (sprawdzam || !konto || !polaczenie || stop || okno.open || s.sprawdzonyTydzien >= nr - 1 || Date.now() < nastepnaProba
    || t() < D.koniecTygodnia(nr - 1) + 90e3) return; // chwila na ostatnie wyniki
  sprawdzam = true; const gra = s, wygrane = [];
  try {
    for (let w = Math.max(s.sprawdzonyTydzien + 1, nr - 3); w < nr; w++) for (const pole in TYG) {
      const i = (await C.topTygodnia(w, pole)).findIndex(x => x.uid === konto);
      if (i >= 0) wygrane.push({ pole, miejsce: i + 1, ile: D.NAGRODY_TOP[i] });
    }
    if (gra !== s || stop) return;
    s.sprawdzonyTydzien = nr - 1;
    const razem = wygrane.reduce((a, w) => a + w.ile, 0); s.klucze += razem; zapisz(true);
    if (razem) pokaz(`<h2>Nagroda za ranking tygodniowy</h2><ul class="lista">${wygrane.map(w => `<li style="grid-template-columns:1fr auto;padding:8px 12px"><span style="text-align:left">${TYG[w.pole]}, miejsce ${w.miejsce}</span><span>+${klucze(w.ile)}</span></li>`).join('')}</ul><div class="rzad"><button class="guz" data-a="zamknij">Zabierz</button></div>`);
  } catch { nastepnaProba = Date.now() + 60e3; } finally { sprawdzam = false; }
}
let wyborZapisu = null;
const opisZapisu = x => `poziom ${x.poziom}, ${monety(x.zarobione)} łącznie`;
const zapytajOZapis = (naKoncie, gosc) => new Promise(ok => {
  wyborZapisu = b => { wyborZapisu = null; okno.close(); ok(b); };
  pokaz(`<h2>Który postęp zostawić?</h2><p>Na koncie: ${opisZapisu(naKoncie)}.<br>W tej przeglądarce: ${opisZapisu(gosc)}.</p><p class="cichy">Wybrany postęp zastąpi drugi na koncie.</p><div class="rzad">${guz('zapisWybor', 'Ten z konta', true, '', 'konto')}${guz('zapisWybor', 'Ten z przeglądarki', true, 'drugi', 'gosc')}</div>`, { stale: true });
});

let zalogowany = null;
async function wejdzNaKonto() {
  if (laduje || konto || !zalogowany) return;
  const u = zalogowany;
  zapisz(); laduje = true;
  try {
    const w = await C.pobierz(), lokalny = pamiec.daj(u), gosc = pamiec.daj(null);
    let x = G.lepszy(w.dane, lokalny), zGoscia = false;
    if (!x) { x = gosc; zGoscia = !!gosc; }
    else if (gosc && gosc.zarobione > x.zarobione && gosc.idGry !== x.idGry) { if (await zapytajOZapis(x, gosc) === 'gosc') { x = gosc; zGoscia = true; } }
    odczep = await C.przejmij(utracone);
    if (zalogowany !== u) return; // wylogowanie w trakcie
    nick = w.nick; s = wczytajAlbo(x); konto = u;
    if (!nick && nickPoZalozeniu) nick = await C.ustawNick(nickPoZalozeniu, null).catch(() => null);
    nickPoZalozeniu = null; laduje = false; tik(); zapisz(true);
    if (zGoscia) pamiec.usun(null);
    if (!nick) oknoLogowania('pierwszyNick'); else { dymek(`Cześć, ${nick}!`); sprawdzNagrody(); }
  } catch (e) {
    const lokalny = pamiec.daj(u); // bez sieci grasz dalej na zapisie z tego urządzenia
    if (lokalny && lokalny.idGry !== s.idGry) dymek('Brak połączenia. Konto wczyta się, gdy wróci internet.');
    else dymek(C.opisBledu(e));
  } finally { laduje = false; rysuj(true); }
}
function utracone() {
  if (stop) return; stop = true; pamiec.zapisz(konto, s);
  pokaz(`<h2>Grasz na innym urządzeniu</h2><p>Konto zostało otwarte gdzie indziej, więc tutaj gra się zatrzymała, żeby postęp się nie pomieszał.</p><div class="rzad">${guz('graj', 'Graj tutaj')}</div>`, { stale: true });
}

// ---------- pętla ----------
const NAZWA_GOTOWE = { firma: 'Firma ulepszona', warsztat: 'Warsztat ulepszony', garaz: 'Garaż ulepszony', sklep: 'Sklep ulepszony', dom: 'Dom ulepszony', pracownik: 'Szkolenie skończone', opcja: 'Nowa opcja warsztatu odblokowana' };
let poziomByl = 0;
function tik() {
  if (stop || laduje) return;
  const { raport, gotowe, klient } = G.uplyw(s, t());
  gotowyKlient(klient);
  if (raport && !okno.open) pokaz(`<h2>Warsztat pracował bez Ciebie</h2><p>Przerwa: ${czas(Math.floor(raport.sek / 60) * 60e3)}<br>Ekipa zebrała <b>${n2o(raport.ile)}</b>.</p>${raport.liczone < raport.sek ? `<p class="cichy">Limit pracy bez Ciebie: ${czas(raport.liczone * 1000)}<br>Ulepsz dom, żeby ten limit był dłuższy.</p>` : ''}<div class="rzad"><button class="guz" data-a="zamknij">Zabierz</button></div>`);
  if (s.przeniesiony && !okno.open) {
    delete s.przeniesiony; zapisz(true);
    pokaz(`<h2>Nowe zasady</h2><p>Monety zarabiasz teraz tylko na zleceniach w garażu. Warsztat daje ${N}: kupujesz za nie opcje, a zapas na koncie wzmacnia pracowników.</p><p>Budynki, pracownicy, części, klucze i poziom zostały. Monety przeliczyliśmy na nową skalę, a stary bonus z resetów zamienił się w boost ${razy(s.boost)}.</p><div class="rzad"><button class="guz" data-a="zamknij">Gramy</button></div>`);
  }
  if (s.nowaFirma && !okno.open) {
    delete s.nowaFirma; zapisz(true);
    pokaz(`<h2>Nowość: Firma</h2><p>Firma to teraz Twój główny cel. Żeby ją ulepszyć, podnieś najpierw Warsztat, Garaż, Sklep, Dom i pracowników.</p><p>Budynki mają 50 poziomów zamiast 25. Twoje poziomy przeliczyliśmy tak, że bonusy zostały takie same. Ulepszasz jeden budynek naraz, a drugą kolejkę możesz kupić za klucze.</p><p>Części nie są już potrzebne do zleceń, tylko do ulepszania budynków.</p><div class="rzad"><button class="guz" data-a="zamknij">Gramy</button></div>`);
  }
  gotowe.forEach(g => dymek(NAZWA_GOTOWE[g]));
  if (poziomByl && s.poziom > poziomByl && D.POZIOMY_WYBORU.some(p => p > poziomByl && p <= s.poziom)) dymek('Możesz zatrudnić nowego pracownika');
  poziomByl = s.poziom;
}
s = wczytajAlbo(pamiec.daj(null));
if (s.klikniecia >= 5) ekran = 'firma';
tik(); rysuj(true);
setInterval(() => { tik(); rysuj(); }, 250);
setInterval(() => { zapisz(); sprawdzNagrody(); }, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) zapisz(true); else { tik(); rysuj(true); } });
addEventListener('pagehide', () => zapisz(true));

C.start(u => {
  zalogowany = u;
  if (u) return wejdzNaKonto();
  if (konto) { odczep?.(); odczep = null; konto = null; nick = null; s = wczytajAlbo(pamiec.daj(null)); poziomByl = 0; ekran = 'warsztat'; rysuj(true); dymek('Wylogowano'); }
}, p => { polaczenie = p; if (p) wejdzNaKonto(); }).catch(e => dymek(C.opisBledu(e)));

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
