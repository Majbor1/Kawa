# Kawa — kalkulator i dziennik

Lekka aplikacja webowa (PWA) po polsku: ocena ekstrakcji espresso, dziennik parzeń i prywatna galeria zdjęć latte art. Nie wymaga frameworka, konta ani płatnego backendu. Wpisy i zdjęcia są przechowywane lokalnie na urządzeniu.

## Najszybszy start na komputerze

Otwórz `index.html` w przeglądarce. Kalkulator i dziennik będą działać; przeglądarka może nie włączyć instalacji PWA ani trybu offline przy otwieraniu pliku bezpośrednio.

## Uruchomienie lokalnego serwera

W folderze projektu uruchom:

```powershell
py -m http.server 8000
```

Otwórz `http://localhost:8000` na komputerze. Aby sprawdzić aplikację na iPhonie w tej samej sieci Wi-Fi, poznaj adres IP komputera poleceniem `ipconfig`, a potem otwórz na iPhonie `http://ADRES-IP-KOMPUTERA:8000`. Zapora systemu może zapytać o dostęp dla Pythona w sieci prywatnej.

## Darmowe udostępnienie przez internet

1. Utwórz darmowe konto GitHub i nowe publiczne repozytorium.
2. Wgraj do niego pliki z tego folderu.
3. W repozytorium wybierz **Settings → Pages**.
4. W sekcji **Build and deployment** ustaw **Deploy from a branch**, wybierz `main` oraz `/ (root)`, a następnie **Save**.
5. Po opublikowaniu GitHub pokaże adres strony. Otwórz go w Safari na iPhonie.

GitHub Pages udostępnia statyczną stronę bez opłat. Dziennik i galeria działają lokalnie i nie synchronizują się między urządzeniami. Wpisy trafiają do pamięci przeglądarki, a zdjęcia do IndexedDB. Nie umieszczaj zdjęć ani prywatnych danych w repozytorium — aplikacja nie wysyła ich na serwer.

## Dodanie do ekranu początkowego iPhone'a

1. Otwórz opublikowany adres w **Safari**.
2. Dotknij przycisku **Udostępnij**.
3. Wybierz **Dodaj do ekranu początkowego**, potem **Dodaj**.

Aplikacja ma własną ikonę `icon.svg` (favicon) oraz `apple-touch-icon.png` (ikona iPhone'a) i otwiera się domyślnie na ekranie **Dziennik**. Po zmianie ikony istniejący skrót może nadal pokazywać poprzednią grafikę — usuń go z ekranu początkowego i dodaj ponownie, jeśli ikona nie odświeży się sama.

Po pierwszym otwarciu aplikacja zapisuje podstawowe pliki do pracy offline. Wpisy dziennika i dodane zdjęcia pozostają na tym iPhonie w Safari także po odświeżeniu. Wyczyszczenie danych witryny może je usunąć. Galeria przyjmuje zdjęcia z biblioteki iPhone'a; przy wielu dużych plikach wybieraj mniejsze zdjęcia, aby oszczędzać pamięć urządzenia.

Po każdym zapisaniu parzenia aplikacja pobiera plik `kawa-dziennik-....json` z kopią wpisów i list palarni oraz kaw. Na iPhonie zachowaj go w aplikacji **Pliki**, najlepiej w iCloud Drive. Aby odzyskać wpisy, wejdź w **Dziennik → Przywróć dziennik z kopii** i wybierz plik. Przywracanie zastępuje aktualny dziennik. Automatyczna kopia obejmuje wpisy i listy kaw, nie zdjęcia z galerii. Przeglądarka pobiera nowy plik przy każdym zapisie — nie nadpisuje po cichu poprzedniej kopii.

W dzienniku dodaj palarnię i jej kawy przyciskami **Dodaj palarnię** i **Dodaj kawę**. Lista jest zapisywana lokalnie. Po zapisaniu parzenia formularz domyślnie wybierze tę samą palarnię i kawę następnym razem.

## Jak działa ocena espresso

Wpisz dozę kawy, uzysk naparu, czas ekstrakcji i ustawienie młynka. Aplikacja porównuje wynik z orientacyjnym punktem wyjścia 1:2 i 25–35 sekund, a następnie podpowiada kierunek korekty. Zakresy są orientacyjne — ziarna, ekspres i młynek wpływają na wynik, więc smak pozostaje najważniejszy. Skala ustawienia młynka jest zapisywana dla Twoich notatek; aplikacja nie zakłada, że ten sam numer oznacza to samo w każdym młynku.

W zakładce **Galeria** naciśnij **Dodaj zdjęcia**, wybierz zdjęcia latte art z biblioteki iPhone'a, a aplikacja zachowa je lokalnie. Każde zdjęcie możesz usunąć przyciskiem **Usuń**.

## Zawartość

- `index.html` — ekran startowy, ocena espresso, formularz i galeria zdjęć.
- `style.css` — prosty, responsywny wygląd.
- `app.js` — wskazówki ekstrakcji, nawigacja, dziennik i lokalna galeria zdjęć.
- `manifest.webmanifest`, `sw.js`, `icon.svg`, `apple-touch-icon.png` — instalacja PWA, tryb offline i ikony.
