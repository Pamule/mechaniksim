// BALANS GRY: wszystkie liczby, nazwy i koszty są tutaj.
// Nazwy, wymagania i układ pochodzą z wersji 1.5.5 na Androida, liczby dobrane na nowo.

export const MAX_OPCJA = 200;
export const PROGI_X2 = [25, 50, 100, 150, 200]; // na tych poziomach opcja zarabia 2x więcej

// zysk = monety na sekundę za 1 poziom, garaz = wymagany poziom garażu
export const OPCJE = [
  { nazwa: 'Podstawowa diagnostyka', zysk: 1,      koszt: 15, garaz: 1 },
  { nazwa: 'Wymiana olejów i filtrów', zysk: 8,    koszt: 150, garaz: 1 },
  { nazwa: 'Naprawa silnika',        zysk: 47,     koszt: 2500, garaz: 1 },
  { nazwa: 'Regulacja zawieszenia',  zysk: 260,    koszt: 45000, garaz: 1 },
  { nazwa: 'Serwis hamulców',        zysk: 1.4e3,  koszt: 800000, garaz: 2 },
  { nazwa: 'Elektronika pojazdu',    zysk: 7.8e3,  koszt: 1.5e07, garaz: 3 },
  { nazwa: 'Kalibracja turbo',       zysk: 44e3,   koszt: 3.2e08, garaz: 4 },
  { nazwa: 'Naprawa skrzyni biegów', zysk: 260e3,  koszt: 7.5e09, garaz: 5 },
  { nazwa: 'Serwis klimatyzacji',    zysk: 1.6e6,  koszt: 1.7e11, garaz: 6 },
  { nazwa: 'Tuning nadwozia',        zysk: 10e6,   koszt: 4e12, garaz: 7 },
  { nazwa: 'Programowanie ECU',      zysk: 65e6,   koszt: 8.5e13, garaz: 8 },
  { nazwa: 'Serwis 24/7',            zysk: 430e6,  koszt: 1.8e15, garaz: 9 },
];
export const WZROST_OPCJI = 1.15;
export const WYMAGANA_POPRZEDNIA = 10; // poziom poprzedniej opcji

export const KLASY = ['Podstawowe', 'Zaawansowane', 'Epickie', 'Legendarne'];
export const CZESCI = [
  { nazwa: 'Podstawowe części',        cena: 60,     klasa: 0 },
  { nazwa: 'Oleje i filtry',           cena: 350,    klasa: 0 },
  { nazwa: 'Zestaw naprawczy silnika', cena: 2e3,    klasa: 0 },
  { nazwa: 'Zawieszenie premium',      cena: 12e3,   klasa: 0 },
  { nazwa: 'Klocki hamulcowe',         cena: 70e3,   klasa: 1 },
  { nazwa: 'Moduły elektroniczne',     cena: 400e3,  klasa: 1 },
  { nazwa: 'Turbo zestaw',             cena: 2.4e6,  klasa: 1 },
  { nazwa: 'Skrzynia biegów',          cena: 14e6,   klasa: 1 },
  { nazwa: 'Układ chłodzenia',         cena: 85e6,   klasa: 2 },
  { nazwa: 'Pakiet nadwozia',          cena: 500e6,  klasa: 2 },
  { nazwa: 'Akumulator rajdowy',       cena: 3e9,    klasa: 3 },
  { nazwa: 'Silnik hybrydowy',         cena: 18e9,   klasa: 3 },
];

// koszt(l) i czas(l): przejście z poziomu l na l+1 (czas w sekundach)
const czas = (start, wzrost, max) => l => Math.min(max, Math.round(start * wzrost ** (l - 1)));
export const BUDYNKI = {
  warsztat: { nazwa: 'Warsztat', max: 50, koszt: l => 500 * 2.1 ** (l - 1), czas: czas(15, 1.32, 8 * 3600) },
  garaz:    { nazwa: 'Garaż',    max: 20, koszt: l => 4000 * 7 ** (l - 1),   czas: czas(45, 1.7, 10 * 3600) },
  sklep:    { nazwa: 'Sklep',    max: 20, koszt: l => 1500 * 6 ** (l - 1),    czas: czas(30, 1.65, 8 * 3600) },
  dom:      { nazwa: 'Dom',      max: 20, koszt: l => 2500 * 5.5 ** (l - 1), czas: czas(40, 1.6, 8 * 3600) },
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
  { rola: 'Szef tuningu',        typ: 'klient',  start: 15, krok: 10 },
  { rola: 'Kierowca testowy',    typ: 'zarobek', start: 10, krok: 5 },
];
export const OPIS_BONUSU = {
  klik: '+% zarobku za kliknięcie', zarobek: '+% całego zarobku', exp: '+% EXP z napraw i zleceń',
  czesci: '-% ceny części', budowa: '-% czasu ulepszania budynków', garaz: '+% nagrody ze zleceń',
  energia: '+% tempa odnawiania energii', epickie: '+% szans na epickie i legendarne części',
  n2o: '+% produkcji N2O', offline: '+% zarobku offline', klient: '+% premii od klienta',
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
  podstawowa:   { nazwa: 'Skrzynka podstawowa',   klucze: 0,  opis: 'Monety, EXP, 1-5 kluczy i 5-10 podstawowych części. 3 razy dziennie za darmo.' },
  zaawansowana: { nazwa: 'Skrzynka zaawansowana', klucze: 5,  opis: 'Monety, EXP, N2O i zaawansowane części, z szansą na epickie.' },
  elitarna:     { nazwa: 'Skrzynka elitarna',     klucze: 15, opis: 'Duży zastrzyk monet, N2O i pewne części epickie lub legendarne.' },
};
export const SKRZYNKA_DZIENNIE = 3, SKRZYNKA_PRZERWA = 30 * 60e3;

export const RANGI = [[1, 'Street Fixer'], [25, 'Engine Tuner'], [60, 'Turbo Tech'], [120, 'Nitro Specialist'], [250, 'Chief Engineer']];

export const ENERGIA_MAX = 100, ENERGIA_CO = 60e3; // 1 punkt na minutę
export const ENERGIA_PAKIET = 50, ENERGIA_KLUCZE = 3, ENERGIA_ZAKUPY = 3;
export const NITRO = { koszt: 60, czas: 5 * 60e3, mnoznik: 2 };
export const KLUCZE_Z_NAPRAW = 10; // limit dzienny
export const KLIKI_NA_SEKUNDE = 12;
export const expNaPoziom = l => 40 + 20 * l;
export const pracaKlienta = l => Math.round(15 + Math.min(100, l) * 0.4);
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
