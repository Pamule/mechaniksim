// BALANS GRY: wszystkie liczby, nazwy i koszty są tutaj.
// Dwa obiegi: garaż daje MONETY (budynki, części, pracownicy), warsztat daje N₂O (opcje, boost pracowników, reset).
// Nazwy, wymagania i układ pochodzą z wersji 1.5.5 na Androida, liczby dobrane na nowo.

export const MAX_OPCJA = 200;
export const PROGI_X2 = [25, 50, 100, 150, 200]; // na tych poziomach opcja zarabia 2x więcej

// koszt i zysk w N₂O; zysk = N₂O za klienta za każdy poziom opcji
// wymaga: czego trzeba, żeby odblokować opcję (poprzednia = poziom opcji wyżej,
// mechanik = poziom mechanika, ekipa = liczba zatrudnionych, reszta = poziomy budynków)
export const OPCJE = [
  { nazwa: 'Podstawowa diagnostyka',   zysk: 2,      koszt: 15,     wymaga: {} },
  { nazwa: 'Wymiana olejów i filtrów', zysk: 14,     koszt: 250,    wymaga: { poprzednia: 10, warsztat: 5 } },
  { nazwa: 'Naprawa silnika',          zysk: 85,     koszt: 3e3,    wymaga: { poprzednia: 10, firma: 2, warsztat: 7, sklep: 3 } },
  { nazwa: 'Regulacja zawieszenia',    zysk: 480,    koszt: 35e3,   wymaga: { poprzednia: 15, firma: 4, warsztat: 9, sklep: 5, garaz: 5 } },
  { nazwa: 'Serwis hamulców',          zysk: 2.6e3,  koszt: 400e3,  wymaga: { poprzednia: 15, firma: 5, warsztat: 11, sklep: 7, garaz: 7, dom: 5 } },
  { nazwa: 'Elektronika pojazdu',      zysk: 14e3,   koszt: 4.5e6,  wymaga: { poprzednia: 20, firma: 9, warsztat: 15, sklep: 11, garaz: 11, dom: 9, mechanik: 10 } },
  { nazwa: 'Kalibracja turbo',         zysk: 78e3,   koszt: 55e6,   wymaga: { poprzednia: 20, firma: 11, warsztat: 19, sklep: 15, garaz: 15, dom: 11, mechanik: 15 } },
  { nazwa: 'Naprawa skrzyni biegów',   zysk: 430e3,  koszt: 700e6,  wymaga: { poprzednia: 25, firma: 15, warsztat: 23, sklep: 17, garaz: 17, dom: 15, mechanik: 25, ekipa: 4 } },
  { nazwa: 'Serwis klimatyzacji',      zysk: 2.4e6,  koszt: 9e9,    wymaga: { poprzednia: 25, firma: 17, warsztat: 28, sklep: 21, garaz: 21, dom: 17, mechanik: 35, ekipa: 5 } },
  { nazwa: 'Tuning nadwozia',          zysk: 13e6,   koszt: 120e9,  wymaga: { poprzednia: 30, firma: 21, warsztat: 32, sklep: 26, garaz: 26, dom: 21, mechanik: 50, ekipa: 6 } },
  { nazwa: 'Programowanie ECU',        zysk: 75e6,   koszt: 1.6e12, wymaga: { poprzednia: 30, firma: 26, warsztat: 36, sklep: 30, garaz: 30, dom: 26, mechanik: 70, ekipa: 7 } },
  { nazwa: 'Serwis 24/7',              zysk: 420e6,  koszt: 22e12,  wymaga: { poprzednia: 40, firma: 30, warsztat: 40, sklep: 34, garaz: 34, dom: 30, mechanik: 90, ekipa: 9 } },
];
// czas odblokowania opcji w sekundach, startuje po spełnieniu wymagań; raz odblokowana zostaje taka także po resecie
export const CZAS_OPCJI = [0, 60, 5 * 60, 15 * 60, 30 * 60, 3600, 2 * 3600, 4 * 3600, 8 * 3600, 12 * 3600, 18 * 3600, 24 * 3600];
export const WZROST_OPCJI = 1.15;
export const KLIENT_START = 3; // tyle płaci klient bez żadnej opcji

export const LACZENIE = 5; // tyle sztuk daje jedną następną, lepszą część
export const KLASY = ['Zwykłe', 'Rzadkie', 'Epickie', 'Legendarne']; // po 3 części w każdej klasie;
// Wartość jednego punktu energii w monetach na danym poziomie. Od niej zależą nagrody, koszty i ceny,
// więc zmiana tych dwóch liczb nie psuje proporcji.
export const MONETY_START = 10, MONETY_WZROST = 1.5;
export const wartosc = l => MONETY_START * MONETY_WZROST ** (l - 1);

// Budynki mają 50 poziomów, ale bonusy i ceny są rozciągnięte na dawnej skali 1-25:
// poziom 1 to 1, poziom 50 to 25, więc najsłabszy i najmocniejszy bonus zostały takie same.
export const MAX_BUDYNEK = 50;
export const skala = l => 1 + (l - 1) * 24 / (MAX_BUDYNEK - 1);
export const wartoscBudynku = l => wartosc(skala(l));

// cena części w punktach energii (razy wartość dla poziomu warsztatu), sklep = wymagany poziom sklepu
export const CZESCI = [
  { nazwa: 'Podstawowe części',        cena: 0.6, sklep: 1,    klasa: 0 },
  { nazwa: 'Oleje i filtry',           cena: 1, sklep: 3,      klasa: 0 },
  { nazwa: 'Zestaw naprawczy silnika', cena: 1.5, sklep: 5,    klasa: 0 },
  { nazwa: 'Zawieszenie premium',      cena: 2.2, sklep: 9,    klasa: 1 },
  { nazwa: 'Klocki hamulcowe',         cena: 3, sklep: 13,     klasa: 1 },
  { nazwa: 'Moduły elektroniczne',     cena: 4, sklep: 17,     klasa: 1 },
  { nazwa: 'Turbo zestaw',             cena: 5, sklep: 21,     klasa: 2 },
  { nazwa: 'Skrzynia biegów',          cena: 6, sklep: 26,     klasa: 2 },
  { nazwa: 'Układ chłodzenia',         cena: 7, sklep: 30,     klasa: 2 },
  { nazwa: 'Pakiet nadwozia',          cena: 8, sklep: 34,     klasa: 3 },
  { nazwa: 'Akumulator rajdowy',       cena: 9, sklep: 38,     klasa: 3 },
  { nazwa: 'Silnik hybrydowy',         cena: 10, sklep: 42,    klasa: 3 },
];

// Czas i koszt na dawnej skali (24 awanse). Każdy nowy awans dostaje swój wycinek, więc suma czasu na budynek
// została ta sama (ok. 48 dni), ale wszystkie budynki czekają teraz w jednej kolejce.
const M = 60, H = 3600, DZ = 86400;
const CZASY = [30, 90, 4 * M, 10 * M, 25 * M, 50 * M, 105 * M, 3.5 * H, 6 * H,
  8 * H, 12 * H, 20 * H, 28 * H, 36 * H, 2 * DZ, 2.5 * DZ, 3 * DZ, 3.5 * DZ, 4 * DZ, 4.5 * DZ, 5 * DZ, 5.5 * DZ, 6.25 * DZ, 7 * DZ];
const KOSZTY = [3, 5, 8, 12, 16, 21, 27, 33, 40, 47, 54, 62, 70, 80, 90, 100, 112, 124, 137, 150, 165, 180, 197, 215]; // punkty energii
const dotad = (tab, x) => { const n = Math.floor(x - 1); return tab.slice(0, n).reduce((a, b) => a + b, 0) + (tab[n] ?? 0) * (x - 1 - n); };
const wycinek = (tab, l) => dotad(tab, skala(l + 1)) - dotad(tab, skala(l));
const zaokr = x => { const k = x < 600 ? 10 : x < H ? 60 : x < DZ ? 300 : H; return Math.max(30, Math.round(x / k) * k); };
// razy = mnożnik kosztu, tempo = mnożnik czasu; KOSZT_KONIEC = ile razy droższy (ponad wartość) jest ostatni awans
const KOSZT_KONIEC = 3;
const bud = (nazwa, razy, tempo = 1) => ({ nazwa,
  koszt: l => Math.round(wartoscBudynku(l) * wycinek(KOSZTY, l) * razy * (1 + (KOSZT_KONIEC - 1) * (l - 1) / 48)),
  czas: l => zaokr(wycinek(CZASY, l) * tempo) });
export const BUDYNKI = { firma: bud('Firma', 1.5, 0.6), warsztat: bud('Warsztat', 0.8), garaz: bud('Garaż', 1.2), sklep: bud('Sklep', 0.9), dom: bud('Dom', 1) };

// części do ulepszenia z poziomu l: główna rośnie co 4 poziomy, druga jest z niższej półki (każdy budynek inna)
const DRUGA = { firma: 1, warsztat: 1, garaz: 2, sklep: 3, dom: 2 };
export const czesciBudynku = (b, l) => {
  const i = Math.min(11, Math.floor((l - 1) / 4)), d = Math.max(0, i - DRUGA[b]), razy = b === 'firma' ? 1.5 : 1, w = {};
  w[i] = Math.round((1 + Math.floor((l - 1) / 6)) * razy);
  if (l > 1) w[d] = (w[d] || 0) + Math.round((1 + Math.floor((l - 1) / 5)) * razy);
  return w;
};

// Firma: na poziom N trzeba Warsztatu, Garażu, Sklepu i Domu na N oraz sumy poziomów pracowników
export const SKLAD_FIRMY = ['warsztat', 'garaz', 'sklep', 'dom'];
export const pracownicyFirmy = n => Math.round(250 * ((n - 1) / 49) ** 1.5);
export const BONUS_FIRMY = 1; // % do N₂O, monet i EXP za każdy poziom powyżej pierwszego
export const PROGI_FIRMY = [
  { poziom: 10, opis: '+10 energii dziennie', energia: 10 },
  { poziom: 20, opis: 'Czwarta darmowa skrzynka dziennie', skrzynki: 1 },
  { poziom: 30, opis: '+15 energii dziennie', energia: 15 },
  { poziom: 40, opis: 'Piąta darmowa skrzynka dziennie', skrzynki: 1 },
  { poziom: 50, opis: '+25 energii dziennie', energia: 25 },
];
// druga kolejka ulepszania; dni: 0 = na stałe
export const KOLEJKI = [{ dni: 7, klucze: 100 }, { dni: 15, klucze: 180 }, { dni: 30, klucze: 300 }, { dni: 0, klucze: 1000 }];

// typ bonusu, bonus na 1. poziomie i przyrost na poziom (w %)
export const PRACOWNICY = [
  { rola: 'Mechanik',            typ: 'klik',    start: 20, krok: 10 },
  { rola: 'Majster',             typ: 'zarobek', start: 5,  krok: 3 },
  { rola: 'Instruktorka',        typ: 'exp',     start: 10, krok: 5 },
  { rola: 'Wulkanizator',        typ: 'czesci',  start: 2,  krok: 1 },
  { rola: 'Spawacz',             typ: 'budowa',  start: 2,  krok: 1 },
  { rola: 'Szef pit stopu',      typ: 'garaz',   start: 10, krok: 6 },
  { rola: 'Kierowniczka zmiany', typ: 'klucze',  start: 10, krok: 5 },
  { rola: 'Rzeczoznawca',        typ: 'epickie', start: 2,  krok: 1 },
  { rola: 'Dyspozytor',          typ: 'zlecenia', start: 2, krok: 1 },
  { rola: 'Elektronik',          typ: 'offline', start: 5,  krok: 4 },
  { rola: 'Szef tuningu',        typ: 'tempo',   start: 10, krok: 5 },
  { rola: 'Kierowca testowy',    typ: 'garaz',   start: 5,  krok: 3 },
];
export const OPIS_BONUSU = {
  klik: '+% siły kliknięcia', zarobek: '+% N₂O od klientów', exp: '+% EXP z napraw i zleceń',
  czesci: '-% ceny części', budowa: '-% czasu ulepszania budynków', garaz: '+% monet ze zleceń',
  klucze: '+% szans na klucz ze zlecenia', epickie: '+% szans na epickie i legendarne części',
  zlecenia: '-% czasu zleceń', offline: '+% N₂O pod nieobecność', tempo: '+% tempa napraw bez klikania',
};
export const MAX_ZNIZKA = { budowa: 50, czesci: 50, zlecenia: 50 }; // górna granica bonusów, które coś skracają
export const POZIOMY_WYBORU = [5, 10, 16, 23, 31, 39, 48, 57, 67, 78, 89, 100]; // poziom mechanika za kolejny wybór
export const MAX_PRACOWNIK = 25;
export const kosztPracownika = (i, l) => Math.round(wartosc(l) * (3 + 0.7 * l) * (1 + i * 0.05)); // monety
export const czasPracownika = l => Math.min(4 * 3600, Math.round(30 * 1.32 ** (l - 1)));

// zlecenia w garażu: losowy czas w minutach, każda minuta to 1 punkt energii
export const ZLECENIE_MIN = 1, ZLECENIE_MAX = 10;
// rodzaj decyduje, w co idzie nagroda (mnożniki monet i EXP), szansa = jak często się trafia
export const RODZAJE = {
  monety: { monety: 1.5, exp: 0.8, szansa: 0.35 },
  exp:    { monety: 0.8, exp: 1.6, szansa: 0.35 },
  rowno:  { monety: 1.1, exp: 1.1,  szansa: 0.3 },
};
export const PREMIA = [1, 1.4];             // losowy rozrzut osobno dla monet i EXP
export const NAGRODA_STALA = 0.3;           // dodatek do nagrody w punktach energii, ważny głównie przy krótkich zleceniach
// części ze zleceń: im dłuższe zlecenie, tym większa szansa i lepsza część
export const szansaCzesci = min => 0.06 * min;
export const jakoscCzesci = (min, los) => los ** (5 / min); // 0 = najsłabsza dostępna, 1 = najlepsza
export const SZANSA_KLUCZA = 0.012;         // za każdą minutę zlecenia
export const NAZWY_NAPRAW = ['Naprawa rozrusznika', 'Regeneracja głowicy', 'Regeneracja turbiny', 'Czyszczenie wtrysków',
  'Naprawa maglownicy', 'Wymiana sondy lambda', 'Naprawa skrzyni biegów', 'Serwis klimatyzacji', 'Wymiana amortyzatorów',
  'Programowanie ECU', 'Uszczelnienie silnika', 'Geometria 3D kół', 'Wymiana filtra DPF', 'Kalibracja turbo', 'Naprawa wydechu',
  'Naprawa zaworów', 'Wymiana łożysk kół', 'Wymiana chłodnicy', 'Naprawa pompy paliwa', 'Wymiana rozrządu', 'Serwis napędu 4x4',
  'Wymiana sprzęgła', 'Płukanie silnika', 'Serwis układu ABS', 'Test kompresji', 'Naprawa alternatora', 'Wymiana oleju',
  'Serwis hamulców', 'Diagnostyka OBD'];

export const SKRZYNKI = {
  podstawowa:   { nazwa: 'Skrzynka podstawowa',   klucze: 0,  opis: 'EXP, 1-2 klucze i 5-10 zwykłych części, z małą szansą na rzadką. 3 razy dziennie za darmo.' },
  zaawansowana: { nazwa: 'Skrzynka zaawansowana', klucze: 5,  opis: 'EXP, 20 energii i 3-6 rzadkich części, z szansą na epickie.' },
  elitarna:     { nazwa: 'Skrzynka elitarna',     klucze: 15, opis: 'EXP, 50 energii, rzadkie i 2-4 epickie części, z szansą na legendarne.' },
};
export const SKRZYNKA_DZIENNIE = 3, SKRZYNKA_PRZERWA = 30 * 60e3;

export const RANGI = [[1, 'Street Fixer'], [25, 'Engine Tuner'], [60, 'Turbo Tech'], [120, 'Nitro Specialist'], [250, 'Chief Engineer']];

export const ENERGIA_MAX = 100;                    // raz na dobę, o północy, energia wraca do 100
export const ENERGIA_PAKIET = 25;
export const CENY_ENERGII = [1, 1, 1, 1, 1, 2, 2, 2, 2, 2]; // klucze za kolejne odnowienia w ciągu dnia
export const NITRO = { klucze: 2, czas: 5 * 60e3, mnoznik: 2 };
// boost pracowników od N₂O na koncie: 1 mln daje 0,05%, potem rośnie coraz wolniej
export const BOOST_OD = 1e6;
export const boostPracownikow = n2o => n2o < BOOST_OD ? 0 : 0.05 * (n2o / BOOST_OD) ** 0.22; // %
// reset warsztatu
export const RESET_N2O = 10e6, RESET_OPCJE = 5;
// zebrane = N₂O od ostatniego resetu, opcje = ile odblokowanych, boost = suma dotychczasowych boostów
export const zyskResetu = (zebrane, opcje, boost) =>
  Math.max(0.05, Math.round(0.5 * (zebrane / RESET_N2O / (1 + boost) ** 2) ** 0.18 * (1 + 0.15 * (opcje - RESET_OPCJE)) * 100) / 100);
export const KLIKI_NA_SEKUNDE = 12;
export const expNaPoziom = l => Math.round(50 * l ** 1.6);
export const expBaza = l => 5 + 0.8 * l;                 // średnio za klienta
export const EXP_LOS = [0.5, 1.5];                       // losowy rozrzut EXP za klienta
export const expZlecenia = (l, energia, garaz) => energia * expBaza(l) * 3 * (1 + 0.04 * (skala(garaz) - 1));
export const pracaKlienta = l => 20 + Math.min(20, Math.floor(l / 5)); // ile pracy trzeba na jednego klienta (1 praca = 1 kliknięcie albo 1 sekunda)
export const limitOffline = dom => (2 + (skala(dom) - 1) * 0.5) * 3600; // sekundy
export const OFFLINE_WYDAJNOSC = 0.5;

const suma = o => Object.values(o).reduce((a, b) => a + b, 0);
export const OSIAGNIECIA = [
  { id: 'k1',   nazwa: 'Pierwszy klient',    opis: 'Napraw 1 klienta',                     cel: 1,    ile: s => s.klienci, klucze: 1 },
  { id: 'k25',  nazwa: 'Rozkręcamy się',     opis: 'Napraw 25 klientów',                   cel: 25,   ile: s => s.klienci, klucze: 2 },
  { id: 'k100', nazwa: 'Serwis 24/7',        opis: 'Napraw 100 klientów',                  cel: 100,  ile: s => s.klienci, klucze: 3 },
  { id: 'o10',  nazwa: 'Pierwsze ulepszenie', opis: 'Ulepsz dowolną opcję do 10 poziomu',  cel: 10,   ile: s => s.rekordOpcji, klucze: 1 },
  { id: 'o50',  nazwa: 'Max opcji',          opis: 'Ulepsz dowolną opcję do 50 poziomu',   cel: 50,   ile: s => s.rekordOpcji, klucze: 5 },
  { id: 'o5',   nazwa: 'Opcja 5 odblokowana', opis: 'Kup piątą opcję warsztatu',           cel: 1,    ile: s => s.kupionaPiata ? 1 : 0, klucze: 3 },
  { id: 'w5',   nazwa: 'Pierwszy krok',      opis: 'Awansuj warsztat do 10 poziomu',        cel: 10,    ile: s => s.budynki.warsztat, klucze: 2 },
  { id: 'w15',  nazwa: 'Mistrz warsztatu',   opis: 'Awansuj warsztat do 30 poziomu',       cel: 30,   ile: s => s.budynki.warsztat, klucze: 10 },
  { id: 'w25',  nazwa: 'Chief Engineer',     opis: 'Awansuj warsztat do 50 poziomu',       cel: 50,   ile: s => s.budynki.warsztat, klucze: 30 },
  { id: 'f5',   nazwa: 'Mała firma',         opis: 'Awansuj Firmę do 5 poziomu',           cel: 5,    ile: s => s.budynki.firma, klucze: 5 },
  { id: 'f15',  nazwa: 'Sieć warsztatów',    opis: 'Awansuj Firmę do 15 poziomu',          cel: 15,   ile: s => s.budynki.firma, klucze: 15 },
  { id: 'f30',  nazwa: 'Znana marka',        opis: 'Awansuj Firmę do 30 poziomu',          cel: 30,   ile: s => s.budynki.firma, klucze: 30 },
  { id: 'f50',  nazwa: 'Imperium',           opis: 'Awansuj Firmę do 50 poziomu',          cel: 50,   ile: s => s.budynki.firma, klucze: 100 },
  { id: 'r1',   nazwa: 'Nowy początek',      opis: 'Zresetuj warsztat',                    cel: 1,    ile: s => s.resety, klucze: 5 },
  { id: 'm25',  nazwa: 'Rosnący poziom',     opis: 'Osiągnij poziom mechanika 25',         cel: 25,   ile: s => s.poziom, klucze: 5 },
  { id: 'm100', nazwa: 'Ekspert serwisu',    opis: 'Osiągnij poziom mechanika 100',        cel: 100,  ile: s => s.poziom, klucze: 15 },
  { id: 'm250', nazwa: 'Legenda warsztatu',  opis: 'Osiągnij poziom mechanika 250',        cel: 250,  ile: s => s.poziom, klucze: 40 },
  { id: 'p1',   nazwa: 'Pierwszy pracownik', opis: 'Odblokuj pierwszego pracownika',       cel: 1,    ile: s => s.pracownicy.filter(Boolean).length, klucze: 2 },
  { id: 'p12',  nazwa: 'Pełna ekipa',        opis: 'Odblokuj wszystkich pracowników',      cel: 12,   ile: s => s.pracownicy.filter(Boolean).length, klucze: 25 },
  { id: 'c50',  nazwa: 'Kolekcjoner części', opis: 'Zgromadź 50 części',                   cel: 50,   ile: s => suma(s.czesci), klucze: 2 },
  { id: 'c250', nazwa: 'Magazyn części',     opis: 'Zgromadź 250 części',                  cel: 250,  ile: s => suma(s.czesci), klucze: 8 },
  { id: 'z1m',  nazwa: 'Pierwszy milion',    opis: 'Zdobądź 1 000 000 monet',              cel: 1e6,  ile: s => s.zarobione, klucze: 3 },
  { id: 'z10m', nazwa: 'Dziesięć milionów',  opis: 'Zdobądź 10 000 000 monet',             cel: 1e7,  ile: s => s.zarobione, klucze: 5 },
];

// ranking tygodniowy: tydzień zaczyna się w poniedziałek o północy (latem o 1:00)
export const TYDZIEN = 604800000, TYDZIEN_START = 342000000;
export const nrTygodnia = t => Math.floor((t - TYDZIEN_START) / TYDZIEN);
export const koniecTygodnia = nr => TYDZIEN_START + (nr + 1) * TYDZIEN;
export const NAGRODY_TOP = [50, 30, 10]; // klucze za 1., 2. i 3. miejsce
