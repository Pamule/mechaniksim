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
  { nazwa: 'Wymiana olejów i filtrów', zysk: 14,     koszt: 250,    wymaga: { poprzednia: 10, warsztat: 3 } },
  { nazwa: 'Naprawa silnika',          zysk: 85,     koszt: 3e3,    wymaga: { poprzednia: 10, warsztat: 4, sklep: 2 } },
  { nazwa: 'Regulacja zawieszenia',    zysk: 480,    koszt: 35e3,   wymaga: { poprzednia: 15, warsztat: 5, sklep: 3, garaz: 3 } },
  { nazwa: 'Serwis hamulców',          zysk: 2.6e3,  koszt: 400e3,  wymaga: { poprzednia: 15, warsztat: 6, sklep: 4, garaz: 4, dom: 3 } },
  { nazwa: 'Elektronika pojazdu',      zysk: 14e3,   koszt: 4.5e6,  wymaga: { poprzednia: 20, warsztat: 8, sklep: 6, garaz: 6, dom: 5, mechanik: 10 } },
  { nazwa: 'Kalibracja turbo',         zysk: 78e3,   koszt: 55e6,   wymaga: { poprzednia: 20, warsztat: 10, sklep: 8, garaz: 8, dom: 6, mechanik: 15 } },
  { nazwa: 'Naprawa skrzyni biegów',   zysk: 430e3,  koszt: 700e6,  wymaga: { poprzednia: 25, warsztat: 12, sklep: 9, garaz: 9, dom: 8, mechanik: 25, ekipa: 4 } },
  { nazwa: 'Serwis klimatyzacji',      zysk: 2.4e6,  koszt: 9e9,    wymaga: { poprzednia: 25, warsztat: 14, sklep: 11, garaz: 11, dom: 9, mechanik: 35, ekipa: 5 } },
  { nazwa: 'Tuning nadwozia',          zysk: 13e6,   koszt: 120e9,  wymaga: { poprzednia: 30, warsztat: 16, sklep: 13, garaz: 13, dom: 11, mechanik: 50, ekipa: 6 } },
  { nazwa: 'Programowanie ECU',        zysk: 75e6,   koszt: 1.6e12, wymaga: { poprzednia: 30, warsztat: 18, sklep: 15, garaz: 15, dom: 13, mechanik: 70, ekipa: 7 } },
  { nazwa: 'Serwis 24/7',              zysk: 420e6,  koszt: 22e12,  wymaga: { poprzednia: 40, warsztat: 20, sklep: 17, garaz: 17, dom: 15, mechanik: 90, ekipa: 9 } },
];
export const WZROST_OPCJI = 1.15;
export const KLIENT_START = 3; // tyle płaci klient bez żadnej opcji

export const KLASY = ['Zwykłe', 'Rzadkie', 'Epickie', 'Legendarne']; // po 3 części w każdej klasie;
// Wartość jednego punktu energii w monetach na danym poziomie. Od niej zależą nagrody, koszty i ceny,
// więc zmiana tych dwóch liczb nie psuje proporcji.
export const MONETY_START = 10, MONETY_WZROST = 1.5;
export const wartosc = l => MONETY_START * MONETY_WZROST ** (l - 1);

// cena części w punktach energii (razy wartość dla poziomu warsztatu), sklep = wymagany poziom sklepu
export const CZESCI = [
  { nazwa: 'Podstawowe części',        cena: 0.8, sklep: 1,    klasa: 0 },
  { nazwa: 'Oleje i filtry',           cena: 1.5, sklep: 2,    klasa: 0 },
  { nazwa: 'Zestaw naprawczy silnika', cena: 2.5, sklep: 3,    klasa: 0 },
  { nazwa: 'Zawieszenie premium',      cena: 4, sklep: 5,      klasa: 1 },
  { nazwa: 'Klocki hamulcowe',         cena: 6, sklep: 7,      klasa: 1 },
  { nazwa: 'Moduły elektroniczne',     cena: 8, sklep: 9,      klasa: 1 },
  { nazwa: 'Turbo zestaw',             cena: 10, sklep: 11,    klasa: 2 },
  { nazwa: 'Skrzynia biegów',          cena: 12, sklep: 13,    klasa: 2 },
  { nazwa: 'Układ chłodzenia',         cena: 14, sklep: 15,    klasa: 2 },
  { nazwa: 'Pakiet nadwozia',          cena: 16, sklep: 17,    klasa: 3 },
  { nazwa: 'Akumulator rajdowy',       cena: 18, sklep: 19,    klasa: 3 },
  { nazwa: 'Silnik hybrydowy',         cena: 20, sklep: 21,    klasa: 3 },
];

// czas ulepszania w sekundach: CZASY[0] to awans na poziom 2, ostatni to awans na poziom 25
const M = 60, H = 3600, DZ = 86400;
export const MAX_BUDYNEK = 25;
export const CZASY = [30, 90, 4 * M, 10 * M, 25 * M, 50 * M, 105 * M, 3.5 * H, 6 * H, // do poziomu 10
  8 * H, 12 * H, 20 * H, 28 * H, 36 * H, 2 * DZ, 2.5 * DZ, 3 * DZ, 3.5 * DZ, 4 * DZ, 4.5 * DZ, 5 * DZ, 5.5 * DZ, 6.25 * DZ, 7 * DZ];
// koszt awansu w punktach energii (ile zleceń trzeba na niego przerobić)
const KOSZTY = [3, 5, 8, 12, 16, 21, 27, 33, 40, 47, 54, 62, 70, 80, 90, 100, 112, 124, 137, 150, 165, 180, 197, 215];
const koszt = razy => l => Math.round(wartosc(l) * KOSZTY[l - 1] * razy);
export const BUDYNKI = {
  warsztat: { nazwa: 'Warsztat', koszt: koszt(0.8) }, garaz: { nazwa: 'Garaż', koszt: koszt(1.2) },
  sklep: { nazwa: 'Sklep', koszt: koszt(0.9) }, dom: { nazwa: 'Dom', koszt: koszt(1) },
};
// części potrzebne do ulepszenia warsztatu z poziomu l
export const czesciWarsztatu = l => {
  const i = Math.min(11, Math.floor((l - 1) / 2)), ile = l % 2 ? 3 : 5;
  return i > 0 ? { [i]: ile, [i - 1]: 3 } : { [i]: ile };
};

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
  klucze: '+% szans na klucz od klienta i ze zlecenia', epickie: '+% szans na epickie i legendarne części',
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
  monety: { nazwa: 'Więcej monet', monety: 1.5, exp: 0.4, szansa: 0.35 },
  exp:    { nazwa: 'Więcej EXP',   monety: 0.4, exp: 1.6, szansa: 0.35 },
  rowno:  { nazwa: 'Po równo',     monety: 1,   exp: 1,   szansa: 0.3 },
};
export const PREMIA = [0.8, 1.3];           // losowy rozrzut osobno dla monet i EXP
export const SZANSA_CZESCI = 0.4;           // jak często zlecenie wymaga części
export const SZANSA_KLUCZA = 0.008;         // za każdą minutę zlecenia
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
export const ENERGIA_PAKIET = 25, ENERGIA_KLUCZE = 1;
export const NITRO = { klucze: 2, czas: 5 * 60e3, mnoznik: 2 };
// boost pracowników od N₂O na koncie: 1 mln daje 0,05%, potem rośnie coraz wolniej
export const BOOST_OD = 1e6;
export const boostPracownikow = n2o => n2o < BOOST_OD ? 0 : 0.05 * (n2o / BOOST_OD) ** 0.22; // %
// reset warsztatu
export const RESET_N2O = 10e6, RESET_OPCJE = 5;
// zebrane = N₂O od ostatniego resetu, opcje = ile odblokowanych, boost = suma dotychczasowych boostów
export const zyskResetu = (zebrane, opcje, boost) =>
  Math.max(0.05, Math.round(0.5 * (zebrane / RESET_N2O / (1 + boost) ** 2) ** 0.18 * (1 + 0.15 * (opcje - RESET_OPCJE)) * 100) / 100);
export const KLUCZE_Z_NAPRAW = 10, SZANSA_KLUCZA_KLIENT = 0.03; // limit dzienny
export const KLIKI_NA_SEKUNDE = 12;
export const expNaPoziom = l => Math.round(50 * l ** 1.6);
export const expBaza = l => 5 + 0.8 * l;                 // średnio za klienta
export const EXP_LOS = [0.5, 1.5];                       // losowy rozrzut EXP za klienta
export const expZlecenia = (l, energia) => energia * expBaza(l) * 3;
export const pracaKlienta = l => 20 + Math.min(20, Math.floor(l / 5)); // ile pracy trzeba na jednego klienta (1 praca = 1 kliknięcie albo 1 sekunda)
export const limitOffline = dom => (2 + (dom - 1) * 0.5) * 3600; // sekundy
export const OFFLINE_WYDAJNOSC = 0.5;

const suma = o => Object.values(o).reduce((a, b) => a + b, 0);
export const OSIAGNIECIA = [
  { id: 'k1',   nazwa: 'Pierwszy klient',    opis: 'Napraw 1 klienta',                     cel: 1,    ile: s => s.klienci, klucze: 1 },
  { id: 'k25',  nazwa: 'Rozkręcamy się',     opis: 'Napraw 25 klientów',                   cel: 25,   ile: s => s.klienci, klucze: 2 },
  { id: 'k100', nazwa: 'Serwis 24/7',        opis: 'Napraw 100 klientów',                  cel: 100,  ile: s => s.klienci, klucze: 3 },
  { id: 'o10',  nazwa: 'Pierwsze ulepszenie', opis: 'Ulepsz dowolną opcję do 10 poziomu',  cel: 10,   ile: s => s.rekordOpcji, klucze: 1 },
  { id: 'o50',  nazwa: 'Max opcji',          opis: 'Ulepsz dowolną opcję do 50 poziomu',   cel: 50,   ile: s => s.rekordOpcji, klucze: 5 },
  { id: 'o5',   nazwa: 'Opcja 5 odblokowana', opis: 'Kup piątą opcję warsztatu',           cel: 1,    ile: s => s.kupionaPiata ? 1 : 0, klucze: 3 },
  { id: 'w5',   nazwa: 'Pierwszy krok',      opis: 'Awansuj warsztat do 5 poziomu',        cel: 5,    ile: s => s.budynki.warsztat, klucze: 2 },
  { id: 'w15',  nazwa: 'Mistrz warsztatu',   opis: 'Awansuj warsztat do 15 poziomu',       cel: 15,   ile: s => s.budynki.warsztat, klucze: 10 },
  { id: 'w25',  nazwa: 'Chief Engineer',     opis: 'Awansuj warsztat do 25 poziomu',       cel: 25,   ile: s => s.budynki.warsztat, klucze: 30 },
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
