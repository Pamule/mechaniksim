// BALANS GRY: wszystkie liczby, nazwy i koszty są tutaj.
// Nazwy, wymagania i układ pochodzą z wersji 1.5.5 na Androida, liczby dobrane na nowo.

export const MAX_OPCJA = 200;
export const PROGI_X2 = [25, 50, 100, 150, 200]; // na tych poziomach opcja zarabia 2x więcej

// zysk = monety za klienta za każdy poziom opcji
// wymaga: czego trzeba, żeby odblokować opcję (poprzednia = poziom opcji wyżej,
// mechanik = poziom mechanika, ekipa = liczba zatrudnionych, reszta = poziomy budynków)
export const OPCJE = [
  { nazwa: 'Podstawowa diagnostyka',   zysk: 2,      koszt: 15,     wymaga: {} },
  { nazwa: 'Wymiana olejów i filtrów', zysk: 14,     koszt: 250,    wymaga: { poprzednia: 10, warsztat: 5 } },
  { nazwa: 'Naprawa silnika',          zysk: 85,     koszt: 3e3,    wymaga: { poprzednia: 10, warsztat: 8, sklep: 2 } },
  { nazwa: 'Regulacja zawieszenia',    zysk: 480,    koszt: 35e3,   wymaga: { poprzednia: 15, warsztat: 11, sklep: 3, garaz: 2 } },
  { nazwa: 'Serwis hamulców',          zysk: 2.6e3,  koszt: 400e3,  wymaga: { poprzednia: 15, warsztat: 14, sklep: 4, garaz: 3, dom: 2 } },
  { nazwa: 'Elektronika pojazdu',      zysk: 14e3,   koszt: 4.5e6,  wymaga: { poprzednia: 20, warsztat: 17, sklep: 5, garaz: 4, dom: 3, mechanik: 10 } },
  { nazwa: 'Kalibracja turbo',         zysk: 78e3,   koszt: 55e6,   wymaga: { poprzednia: 20, warsztat: 20, sklep: 6, garaz: 5, dom: 4, mechanik: 15 } },
  { nazwa: 'Naprawa skrzyni biegów',   zysk: 430e3,  koszt: 700e6,  wymaga: { poprzednia: 25, warsztat: 23, sklep: 8, garaz: 6, dom: 5, mechanik: 25, ekipa: 4 } },
  { nazwa: 'Serwis klimatyzacji',      zysk: 2.4e6,  koszt: 9e9,    wymaga: { poprzednia: 25, warsztat: 26, sklep: 9, garaz: 8, dom: 6, mechanik: 35, ekipa: 5 } },
  { nazwa: 'Tuning nadwozia',          zysk: 13e6,   koszt: 120e9,  wymaga: { poprzednia: 30, warsztat: 30, sklep: 11, garaz: 9, dom: 8, mechanik: 50, ekipa: 6 } },
  { nazwa: 'Programowanie ECU',        zysk: 75e6,   koszt: 1.6e12, wymaga: { poprzednia: 30, warsztat: 34, sklep: 13, garaz: 11, dom: 9, mechanik: 70, ekipa: 7 } },
  { nazwa: 'Serwis 24/7',              zysk: 420e6,  koszt: 22e12,  wymaga: { poprzednia: 40, warsztat: 38, sklep: 15, garaz: 12, dom: 10, mechanik: 90, ekipa: 9 } },
];
export const WZROST_OPCJI = 1.15;
export const KLIENT_START = 3; // tyle płaci klient bez żadnej opcji

export const KLASY = ['Zwykłe', 'Rzadkie', 'Epickie', 'Legendarne']; // po 3 części w każdej klasie;
// cena = cena przy warsztacie na 1. poziomie; z każdym poziomem warsztatu wszystkie części drożeją
export const WZROST_CEN = 1.65;
export const CZESCI = [
  { nazwa: 'Podstawowe części',        cena: 10,    klasa: 0 },
  { nazwa: 'Oleje i filtry',           cena: 22,    klasa: 0 },
  { nazwa: 'Zestaw naprawczy silnika', cena: 45,    klasa: 0 },
  { nazwa: 'Zawieszenie premium',      cena: 95,    klasa: 1 },
  { nazwa: 'Klocki hamulcowe',         cena: 200,   klasa: 1 },
  { nazwa: 'Moduły elektroniczne',     cena: 420,   klasa: 1 },
  { nazwa: 'Turbo zestaw',             cena: 900,   klasa: 2 },
  { nazwa: 'Skrzynia biegów',          cena: 1900,  klasa: 2 },
  { nazwa: 'Układ chłodzenia',         cena: 4000,  klasa: 2 },
  { nazwa: 'Pakiet nadwozia',          cena: 8400,  klasa: 3 },
  { nazwa: 'Akumulator rajdowy',       cena: 17500, klasa: 3 },
  { nazwa: 'Silnik hybrydowy',         cena: 37000, klasa: 3 },
];

// koszt(l) i czas(l): przejście z poziomu l na l+1 (czas w sekundach)
const czas = (start, wzrost, max) => l => Math.min(max, Math.round(start * wzrost ** (l - 1)));
export const BUDYNKI = {
  warsztat: { nazwa: 'Warsztat', max: 50, koszt: l => 60 * 2.05 ** (l - 1), czas: czas(15, 1.32, 8 * 3600) },
  garaz:    { nazwa: 'Garaż',    max: 20, koszt: l => 1500 * 6.5 ** (l - 1),   czas: czas(45, 1.7, 10 * 3600) },
  sklep:    { nazwa: 'Sklep',    max: 20, koszt: l => 400 * 5.5 ** (l - 1),    czas: czas(30, 1.65, 8 * 3600) },
  dom:      { nazwa: 'Dom',      max: 20, koszt: l => 2500 * 7 ** (l - 1), czas: czas(40, 1.6, 8 * 3600) },
};
// części potrzebne do ulepszenia warsztatu z poziomu l
export const czesciWarsztatu = l => {
  const i = Math.min(11, Math.floor((l - 1) / 4)), ile = 2 + ((l - 1) % 4) * 2;
  return i > 0 ? { [i]: ile, [i - 1]: ile + 2 } : { [i]: ile };
};

// typ bonusu, bonus na 1. poziomie i przyrost na poziom (w %)
export const PRACOWNICY = [
  { rola: 'Mechanik',            typ: 'klik',    start: 20, krok: 10 },
  { rola: 'Majster',             typ: 'zarobek', start: 5,  krok: 3 },
  { rola: 'Instruktorka',        typ: 'exp',     start: 10, krok: 5 },
  { rola: 'Wulkanizator',        typ: 'czesci',  start: 2,  krok: 1 },
  { rola: 'Spawacz',             typ: 'budowa',  start: 2,  krok: 1 },
  { rola: 'Szef pit stopu',      typ: 'garaz',   start: 10, krok: 6 },
  { rola: 'Kierowniczka zmiany', typ: 'energia', start: 5,  krok: 4 },
  { rola: 'Rzeczoznawca',        typ: 'epickie', start: 2,  krok: 1 },
  { rola: 'Dyspozytor',          typ: 'n2o',     start: 10, krok: 5 },
  { rola: 'Elektronik',          typ: 'offline', start: 5,  krok: 4 },
  { rola: 'Szef tuningu',        typ: 'tempo',   start: 10, krok: 5 },
  { rola: 'Kierowca testowy',    typ: 'zarobek', start: 10, krok: 5 },
];
export const OPIS_BONUSU = {
  klik: '+% siły kliknięcia', zarobek: '+% całego zarobku', exp: '+% EXP z napraw i zleceń',
  czesci: '-% ceny części', budowa: '-% czasu ulepszania budynków', garaz: '+% nagrody ze zleceń',
  energia: '+% tempa odnawiania energii', epickie: '+% szans na epickie i legendarne części',
  n2o: '+% produkcji N2O', offline: '+% zarobku offline', tempo: '+% tempa napraw bez klikania',
};
export const POZIOMY_WYBORU = [2, 5, 10, 16, 24, 34, 46, 60, 75, 90, 105, 120]; // poziom mechanika za kolejny wybór
export const MAX_PRACOWNIK = 25;
export const kosztPracownika = (i, l) => Math.round((8 + 5 * l) * (1 + i * 0.12)); // N2O
export const czasPracownika = l => Math.min(4 * 3600, Math.round(30 * 1.32 ** (l - 1)));

// zlecenia w garażu: czas w s, koszt energii, od którego poziomu garażu
export const ZLECENIA = [
  { czas: 60, energia: 4, garaz: 1 }, { czas: 300, energia: 10, garaz: 1 },
  { czas: 900, energia: 18, garaz: 2 }, { czas: 1800, energia: 28, garaz: 3 },
  { czas: 3600, energia: 40, garaz: 5 }, { czas: 7200, energia: 60, garaz: 7 },
];
export const NAZWY_NAPRAW = ['Naprawa rozrusznika', 'Regeneracja głowicy', 'Regeneracja turbiny', 'Czyszczenie wtrysków',
  'Naprawa maglownicy', 'Wymiana sondy lambda', 'Naprawa skrzyni biegów', 'Serwis klimatyzacji', 'Wymiana amortyzatorów',
  'Programowanie ECU', 'Uszczelnienie silnika', 'Geometria 3D kół', 'Wymiana filtra DPF', 'Kalibracja turbo', 'Naprawa wydechu',
  'Naprawa zaworów', 'Wymiana łożysk kół', 'Wymiana chłodnicy', 'Naprawa pompy paliwa', 'Wymiana rozrządu', 'Serwis napędu 4x4',
  'Wymiana sprzęgła', 'Płukanie silnika', 'Serwis układu ABS', 'Test kompresji', 'Naprawa alternatora', 'Wymiana oleju',
  'Serwis hamulców', 'Diagnostyka OBD'];

export const SKRZYNKI = {
  podstawowa:   { nazwa: 'Skrzynka podstawowa',   klucze: 0,  opis: 'Monety, EXP, 1-2 klucze i 5-10 zwykłych części, z małą szansą na rzadką. 3 razy dziennie za darmo.' },
  zaawansowana: { nazwa: 'Skrzynka zaawansowana', klucze: 5,  opis: 'Monety, EXP, N2O i 3-6 rzadkich części, z szansą na epickie.' },
  elitarna:     { nazwa: 'Skrzynka elitarna',     klucze: 15, opis: 'Dużo monet, N2O, rzadkie i 2-4 epickie części, z szansą na legendarne.' },
};
export const SKRZYNKA_DZIENNIE = 3, SKRZYNKA_PRZERWA = 30 * 60e3;

export const RANGI = [[1, 'Street Fixer'], [25, 'Engine Tuner'], [60, 'Turbo Tech'], [120, 'Nitro Specialist'], [250, 'Chief Engineer']];

export const ENERGIA_MAX = 100, ENERGIA_CO = 60e3; // 1 punkt na minutę
export const ENERGIA_PAKIET = 50, ENERGIA_KLUCZE = 3, ENERGIA_ZAKUPY = 3;
export const NITRO = { koszt: 60, czas: 5 * 60e3, mnoznik: 2 };
export const KLUCZE_Z_NAPRAW = 10; // limit dzienny
export const KLIKI_NA_SEKUNDE = 12;
export const expNaPoziom = l => 40 + 20 * l;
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
  { id: 'w25',  nazwa: 'Chief Engineer',     opis: 'Awansuj warsztat do 25 poziomu',       cel: 25,   ile: s => s.budynki.warsztat, klucze: 10 },
  { id: 'w30',  nazwa: 'Mistrz warsztatu',   opis: 'Awansuj warsztat do 30 poziomu',       cel: 30,   ile: s => s.budynki.warsztat, klucze: 15 },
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
