# Warsztat Głównego Mechanika

Gra typu idle clicker w przeglądarce. Zwykły HTML, CSS i JavaScript: nie trzeba nic instalować ani budować.

## 1. GitHub Pages

1. Utwórz na GitHubie publiczne repozytorium, np. `mechaniksim`.
2. Kliknij **Add file > Upload files** i przeciągnij **zawartość** tego folderu (`index.html` ma leżeć na samej górze repozytorium).
3. Wejdź w **Settings > Pages**, wybierz **Deploy from a branch**, gałąź `main`, folder `/ (root)` i zapisz.
4. Po chwili gra działa pod adresem `https://TWOJ-LOGIN.github.io/mechaniksim/`.

Bez części 2 (Firebase) gra też działa, tylko bez kont i rankingu.

## 2. Firebase

Możesz użyć tego samego projektu co w Dziesięciu Kluczach. Mechanik trzyma wszystko w osobnej gałęzi `mechaniksim`.

1. Otwórz `firebase-config.js` i wklej dane z konsoli Firebase (**Ustawienia projektu > Twoje aplikacje**). Potrzebne jest też `databaseURL`.
2. **Authentication > Sign-in method**: włącz **E-mail/hasło**.
3. **Authentication > Settings > Authorized domains**: dodaj `TWOJ-LOGIN.github.io`.
4. **Realtime Database > Rules**: dodaj reguły z `database.rules.json`.

> **Uwaga na reguły Dziesięciu Kluczy.** Jeśli używasz tego samego projektu, NIE podmieniaj całych reguł, bo zepsujesz tamtą grę.
> Najpierw skopiuj obecne reguły w bezpieczne miejsce. Potem wklej tylko blok `"mechaniksim": { ... }` obok istniejących bloków wewnątrz `"rules"` i rozdziel je przecinkiem.
> Jeśli na samej górze `"rules"` jest `".read": true` albo `".write": true`, obejmuje to także Mechanika i jego zabezpieczenia nie zadziałają.

Dane z `firebase-config.js` mogą być publiczne. Bazy pilnują reguły, a nie ten plik.

## Co jest gdzie

| Plik | Do czego |
|---|---|
| `js/dane.js` | wszystkie liczby, nazwy, koszty i czasy; tu zmieniasz balans |
| `js/gra.js` | zasady gry |
| `js/main.js` | ekrany i przyciski |
| `js/chmura.js` | konta, zapis, ranking |
| `styl.css` | wygląd |
| `assets/` | grafiki |
| `sw.js` | działanie bez internetu; po podmianie grafiki o tej samej nazwie zwiększ numer w `PAMIEC` |

Gra liczy się w przeglądarce, więc reguły pilnują kont i nicków, ale nie wykryją gracza, który oszukuje na własnym wyniku.
