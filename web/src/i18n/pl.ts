// SPDX-License-Identifier: MIT
// The page's texts in Polish (index.ts). pl-apps.txt: the apps' descriptions, "id|description".
import type { Dictionary } from "./index.ts";
import appsText from "./pl-apps.txt?raw";

/** "1 pakiet", "2 pakiety", "5 pakietów". */
const plural = (n: string, one: string, few: string, many: string): string => {
	const k = Number(n), d = k % 10, h = k % 100;
	return `${n} ${k === 1 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many}`;
};

const texts: Record<string, string> = {
	// the page's apps, windows and menus
	"Terminal": "Terminal", "Console": "Konsola", "Web Preview": "Podgląd WWW", "Settings": "Ustawienia", "System": "System", "Docs": "Dokumentacja", "Private Tab": "Karta prywatna", "Android Apps": "Apki Android", "VPN for everything": "VPN na wszystko",
	"Close": "Zamknij", "Minimize": "Minimalizuj", "Maximize": "Maksymalizuj", "Restore": "Przywróć", "Back": "Wstecz", "Open": "Otwórz", "Show": "Pokaż", "Copy": "Kopiuj", "Paste": "Wklej",
	"Cancel": "Anuluj", "Retry": "Spróbuj ponownie", "Clear": "Wyczyść", "Next": "Następne", "Keep": "Zostaw", "Send": "Wyślij", "Send files": "Wyślij pliki", "Send files…": "Wyślij pliki…", "Into Downloads": "Do Downloads",
	"Search apps": "Szukaj aplikacji", "Search the apps": "Szukaj aplikacji", "Search…": "Szukaj…", "All apps": "Wszystkie", "Apps": "Aplikacje", "Apps…": "Aplikacje…", "Results": "Wyniki", "Groups": "Foldery", "Launcher": "Aplikacje", "Application Launcher": "Menu aplikacji",
	"Popular": "Popularne", "A good place to start": "Dobre na początek", "Recent": "Ostatnie", "The apps you ran last": "Ostatnio uruchamiane", "Favourites": "Ulubione",
	"Home": "Start", "Home screen": "Ekran główny", "Home Screen": "Ekran główny", "Back to the home screen": "Wróć na ekran główny", "App Switcher": "Otwarte aplikacje", "Home (double tap: App Switcher)": "Start (dwa stuknięcia: otwarte aplikacje)",
	"More options": "Więcej opcji", "Page": "Strona", "Pages": "Strony", "Navigation bar": "Pasek nawigacji", "Status bar": "Pasek stanu", "Dock": "Dok", "Desktop": "Pulpit", "Windows": "Okna", "All Windows": "Wszystkie okna",
	"Keep in Dock": "Zostaw w doku", "Remove from Dock": "Usuń z doku", "Move Left": "Przesuń w lewo", "Move Right": "Przesuń w prawo", "Make Default Desktop": "Ustaw jako pulpit na start", "Not the Default Desktop": "Nie otwieraj na start",
	"New Terminal": "Nowy terminal", "New Tab": "Nowa karta", "new tab": "nowa karta", "Change Wallpaper…": "Zmień tapetę…", "Peek at Desktop": "Pokaż pulpit", "Show hidden icons": "Pokaż ukryte ikony", "Task Manager": "Menedżer zadań",
	// quick settings
	"Quick Settings": "Szybkie ustawienia", "Quick settings": "Szybkie ustawienia", "Toggles": "Przełączniki", "Devices and resources": "Urządzenia i zasoby", "Notifications": "Powiadomienia", "No notifications": "Brak powiadomień",
	"Dark theme": "Ciemny", "Dark Mode": "Tryb ciemny", "Full screen": "Pełny ekran", "Full Screen": "Pełny ekran", "Wallpaper": "Tapeta", "Display": "Ekran", "Random": "Losowa", "Fixed": "Stała", "On": "Wł.", "Off": "Wył.", "Shown": "Widoczny", "Hidden": "Ukryty",
	"Network": "Sieć", "Sound": "Dźwięk", "Bluetooth": "Bluetooth", "Processor": "Procesor", "Memory": "Pamięć", "Data disk": "Dysk danych", "Data Disk": "Dysk danych", "Servers": "Serwery", "Serial": "Port szer.", "USB": "USB", "Transfers": "Pliki", "Clipboard": "Schowek",
	"Kernel log": "Dziennik jądra", "Kernel Log": "Dziennik jądra", "Keyboard shortcuts": "Skróty klawiszowe", "Keyboard Shortcuts": "Skróty klawiszowe", "About unkernel": "O unkernel", "Power menu": "Menu zasilania", "Power": "Zasilanie",
	"Suspend": "Uśpij", "Resume": "Wznów", "Reboot": "Uruchom ponownie", "Reboot to apply": "Uruchom ponownie", "Reboot to Apply": "Uruchom ponownie", "Leave Safe Mode": "Wyjdź z trybu awaryjnego", "Leave safe mode": "Wyjdź z trybu awaryjnego",
	"Running": "Działa", "Starting": "Uruchamia się", "Booting": "Uruchamia się", "Stopped": "Zatrzymany", "Paused": "Wstrzymany", "Suspended": "Uśpiony", "Suspending…": "Usypiam…", "Resuming…": "Wznawiam…", "System…": "System…", "Settings…": "Ustawienia…",
	// settings: sections
	"Machine": "Komputer", "The virtual machine and the kernel. Applied when you reboot.": "Maszyna wirtualna i jądro. Działa po ponownym uruchomieniu.",
	"Distro": "Dystrybucja", "The Linux that starts here. Applied when you reboot.": "Linux, który się tu uruchamia. Działa po ponownym uruchomieniu.",
	"Storage": "Pamięć na dane", "The data disk: /data and your changes to the root, kept in this browser.": "Dysk danych: Twoje pliki i zmiany w systemie, trzymane w tej przeglądarce.",
	"The system's internet, and the web servers that run in it.": "Internet systemu i serwery WWW, które w nim działają.",
	"Display and sound": "Ekran i dźwięk", "The system's devices (applied when you reboot), and the terminal's font and colours (at once).": "Urządzenia systemu (po ponownym uruchomieniu) oraz czcionka i kolory terminala (od razu).",
	"Serial ports": "Porty szeregowe", "This browser's serial devices as the system's /dev/ttyACM ports. Applied at once.": "Urządzenia szeregowe przeglądarki jako porty /dev/ttyACM systemu. Działa od razu.",
	"The system's Bluetooth adapter, and the devices it can find. Applied at once.": "Adapter Bluetooth systemu i urządzenia, które może znaleźć. Działa od razu.",
	"USB devices": "Urządzenia USB", "This browser's USB devices on the system's USB ports. Applied at once.": "Urządzenia USB przeglądarki w portach USB systemu. Działa od razu.",
	"Look and desktop": "Wygląd i pulpit", "How this page looks, and the desktop that opens at the start. Applied at once.": "Wygląd tej strony i pulpit, który otwiera się na start. Działa od razu.",
	"Session": "Sesja", "Saving the running system when the tab is hidden or closed.": "Zapisywanie działającego systemu, gdy karta jest ukryta lub zamykana.",
	"Keyboard": "Klawiatura", "Shortcuts work anywhere:": "Skróty działają wszędzie:", ", then a key.": ", a potem klawisz.", ", then a key": ", a potem klawisz", "About": "Informacje",
	// settings: options
	"CPUs": "Procesory", "suggested": "zalecane", "auto": "auto", "Worker thread": "Osobny wątek", "always on with several CPUs": "zawsze włączony przy kilku procesorach", "the kernel off the page's main thread": "jądro poza głównym wątkiem strony",
	"More than one boots the SMP kernel, each CPU in a Web Worker (as with Worker thread); a suspended session resumes on as many.": "Przy więcej niż jednym każdy procesor działa we własnym wątku. Uśpiona sesja wraca na tylu samo procesorach.",
	"JIT compiler": "Kompilator JIT", "makes programs run many times faster": "programy działają wiele razy szybciej", "Verbose boot": "Szczegółowy start", "show all kernel messages": "pokaż wszystkie komunikaty jądra",
	"Swap": "Pamięć wymiany", "zram (default)": "zram (domyślnie)", "zswap + disk": "zswap + dysk", "Off (default)": "Wyłączona (domyślnie)", "Kernel command line": "Parametry jądra",
	"A compressed RAM disk of half the memory. The guest fits more than its memory, slower for what is swapped out. Default zram (phones and tablets).": "Skompresowany dysk w pamięci, wielkości jej połowy. System mieści więcej, niż ma pamięci, ale to, co trafi do wymiany, działa wolniej. Na telefonach i tabletach domyślnie zram.",
	"A compressed RAM disk of half the memory. The guest fits more than its memory, slower for what is swapped out. Default zram (up to 1 GiB of memory).": "Skompresowany dysk w pamięci, wielkości jej połowy. System mieści więcej, niż ma pamięci, ale to, co trafi do wymiany, działa wolniej. Do 1 GiB pamięci domyślnie zram.",
	"None (a bare shell)": "Brak (sam wiersz poleceń)", "What you install and change is kept on this browser's disk, for each system on its own.": "To, co instalujesz i zmieniasz, zostaje w tej przeglądarce, osobno dla każdego systemu.",
	"Safe mode": "Tryb awaryjny", "start without your changes, to repair a system that no longer starts": "start bez Twoich zmian, żeby naprawić system, który już się nie uruchamia",
	"Open a private tab": "Otwórz kartę prywatną", "A fresh system that saves nothing.": "Świeży system, który niczego nie zapisuje.", "your files and programs, saved in this browser": "Twoje pliki i programy, zapisane w tej przeglądarce",
	"Disk size": "Rozmiar dysku", "Grows when you reboot, never shrinks; it takes space only as it fills": "Rośnie po ponownym uruchomieniu, nigdy nie maleje; zajmuje miejsce dopiero, gdy się zapełnia",
	"Site storage": "Miejsce tej strony", "the browser may clear it": "przeglądarka może to usunąć", "kept by the browser": "przeglądarka tego nie usunie", "Saved in this browser (OPFS)": "Zapisany w tej przeglądarce (OPFS)",
	"Export": "Eksportuj", "Import…": "Importuj…", "Reset": "Wyczyść dysk", "Internet": "Internet", "On, through my own server": "Wł., przez mój serwer", "Goes through": "Idzie przez", "this page's": "serwer tej strony,", "server, which sees which sites are opened, not what is on the encrypted (https) ones.": "który widzi, jakie strony są otwierane, ale nie widzi treści tych szyfrowanych (https).",
	"for people who use Tailscale: the system joins your private network and reaches its devices; the rest of the internet goes as usual, or through an exit node you choose": "dla osób z Tailscale: system dołącza do Twojej prywatnej sieci i widzi jej urządzenia; reszta internetu działa jak zwykle albo przez wybrany węzeł",
	"Web servers": "Serwery WWW", "A web server running in the system (e.g.": "Serwer WWW działający w systemie (np.", "), in a window over the terminal or a tab of its own while this page stays open.": "), w oknie nad terminalem albo we własnej karcie, dopóki ta strona jest otwarta.", "opens it too.": "też go otwiera.", "Port": "Port", "Preview": "Podgląd",
	"the system's own screen, keyboard and mouse (some games and desktops need it)": "własny ekran, klawiatura i mysz systemu (potrzebują ich niektóre gry i pulpity)",
	"3D graphics (OpenGL)": "Grafika 3D (OpenGL)", "3D graphics (Vulkan)": "Grafika 3D (Vulkan)", "on this device's graphics chip, through the browser's WebGL": "na układzie graficznym tego urządzenia, przez WebGL przeglądarki", "on this device's graphics chip, through the browser's WebGPU": "na układzie graficznym tego urządzenia, przez WebGPU przeglądarki",
	"programs in the system play sound here": "programy z systemu grają tutaj", "Microphone": "Mikrofon", "Camera": "Kamera", "the browser asks for it only when a program records": "przeglądarka pyta dopiero, gdy program nagrywa", "the browser asks for it only when a program uses it": "przeglądarka pyta dopiero, gdy program jej używa",
	"Font size": "Rozmiar czcionki", "Colours": "Kolory", "Auto": "Auto", "Dark": "Ciemny", "Light": "Jasny", "Light or dark": "Jasny czy ciemny", "See-through window": "Przezroczyste okno", "the desktop shows through, blurred": "widać przez nie rozmyty pulpit",
	"Language": "Język", "The page's own texts; the programs keep theirs. Applied when you reboot.": "Teksty tej strony; programy mają swoje. Działa po ponownym uruchomieniu.", "Auto (the browser's)": "Auto (jak w przeglądarce)",
	"Connect…": "Połącz…", "Connected": "Połączone", "Disconnect": "Rozłącz", "Allow…": "Zezwól…", "No devices": "Brak urządzeń",
	"Look of this page": "Wygląd tej strony", "Desktop opened at the start": "Pulpit otwierany na start", "This page (none)": "Ta strona (żaden)", "KDE (keeps running)": "KDE (pamięta stan)",
	"Each app has windows of its own on this page. With a desktop chosen, apps open in it instead.": "Każda aplikacja ma na tej stronie własne okna. Gdy wybierzesz pulpit, aplikacje otwierają się w nim.",
	"Default": "Domyślna", "Photo": "Zdjęcie", "Photos": "Zdjęcia", "More photos": "Więcej zdjęć", "Dim": "Przyciemnienie", "Blur": "Rozmycie", "Photo by": "Zdjęcie:", "Photos come from": "Zdjęcia pochodzą z", "on Unsplash.": "na Unsplash.",
	", which this page contacts on every load; Default and the presets make no request.": ", z którym ta strona łączy się przy każdym otwarciu; tapeta domyślna i gotowe wzory niczego nie pobierają.", ", contacted only while this section is open.": ", z którym strona łączy się tylko, gdy ta sekcja jest otwarta.",
	"Suspend in the background": "Usypianie w tle", "At once (default)": "Od razu (domyślnie)", "At once": "Od razu", "After 30 s": "Po 30 s", "After 5 min": "Po 5 min",
	"When the tab has been hidden that long, a system you have used since it booted is saved as with Suspend and paused; shown again, it goes on where it was (or, if the browser dropped the page meanwhile, resumes from the saved session). Default: at once on phones and tablets, which may drop a background tab at any time.": "Gdy karta jest ukryta tak długo, używany system zapisuje się i zatrzymuje. Po powrocie działa dalej od tego samego miejsca. Na telefonach i tabletach domyślnie od razu, bo mogą zamknąć kartę w tle w każdej chwili.",
	"When the tab has been hidden that long, a system you have used since it booted is saved as with Suspend and paused; shown again, it goes on where it was (or, if the browser dropped the page meanwhile, resumes from the saved session). Default: off on desktops, where a background tab keeps running.": "Gdy karta jest ukryta tak długo, używany system zapisuje się i zatrzymuje. Po powrocie działa dalej od tego samego miejsca. Na komputerach domyślnie wyłączone, bo karta w tle działa dalej.",
	"Ask before closing": "Pytaj przed zamknięciem", "while a system you used runs": "gdy działa system, którego używasz",
	"Layout": "Układ", "Layout of Wayland apps": "Układ klawiatury w aplikacjach", "applies at once": "działa od razu", "Anywhere:": "Wszędzie:",
	"What each key types in the apps' windows (foot, Firefox, GTK apps): set it to this device's layout. Auto follows the browser's where it tells (Chrome, Edge), else English (US). Terminals type what the browser gives them.": "Co wpisuje każdy klawisz w oknach aplikacji: ustaw układ tego urządzenia. Auto bierze go z przeglądarki, jeśli go podaje (Chrome, Edge), a jeśli nie, używa angielskiego (US).",
	"Polish": "polski", "German": "niemiecki", "French": "francuski", "Spanish": "hiszpański", "Ukrainian": "ukraiński", "Czech": "czeski", "Italian": "włoski", "English (US)": "angielski (US)", "English (UK)": "angielski (UK)",
	": Linux compiled to WebAssembly, running unmodified aarch64 user space in your browser tab.": ": Linux skompilowany do WebAssembly, uruchamiający zwykłe programy aarch64 w karcie przeglądarki.",
	"source": "źródło", "this fork": "ten fork", "kernel": "jądro", "distro": "dystrybucja", "local build": "własna kompilacja", "Built on": "Oparte na", "and": "i", "Made with": "Zrobione z", "by": "przez", "full credits": "pełne podziękowania", "licenses": "licencje", "sponsored by": "sponsor:",
	// devices
	"A USB serial device (an ESP32, an Arduino) for the system: Connect, pick it, then use its": "Urządzenie szeregowe USB (ESP32, Arduino) dla systemu: naciśnij Połącz, wybierz je i używaj portu", "port in the system (": "w systemie (", ", esptool, arduino-cli). Ports allowed here before come back at the next boot.": ", esptool, arduino-cli). Porty, na które raz pozwolisz, wracają przy następnym starcie.",
	"Bluetooth is not available:": "Bluetooth jest niedostępny:", "this browser has no Web Bluetooth (Chrome, Edge and other Chromium-based browsers have it)": "ta przeglądarka nie ma Web Bluetooth (mają je Chrome, Edge i inne oparte na Chromium)",
	// transfers and messages
	"Nothing has moved between the host and the guest yet. Drop files on an app or a terminal, or send them from here.": "Nic jeszcze nie wysłano. Upuść pliki na aplikację lub terminal albo wyślij je stąd.", "Paste into the terminal…": "Wklej do terminala…",
	"The files go in as soon as the system goes on": "Pliki wgrają się, gdy tylko system ruszy dalej", "The download starts as soon as the system goes on": "Pobieranie zacznie się, gdy tylko system ruszy dalej",
	"Files can be copied in once the system is running": "Pliki można wysłać, gdy system już działa", "Files can be saved once the system is running": "Pliki można pobrać, gdy system już działa", "Apps open once the system is running": "Aplikacje otworzą się, gdy system już działa", "The system is not running yet": "System jeszcze nie działa", "The terminal is still opening": "Terminal jeszcze się otwiera",
	"Reading from the guest…": "Czytam z systemu…", "Saving disks…": "Zapisuję dyski…", "Diagnostics copied": "Skopiowano diagnostykę", "Exporting the data disk…": "Eksportuję dysk danych…", "Resetting the data disk… the page reloads when it is done": "Czyszczę dysk danych… potem strona się odświeży",
	"A private tab saves nothing, so it cannot suspend": "Karta prywatna niczego nie zapisuje, więc nie da się jej uśpić", "Private tab: nothing is saved. Close the tab and it is all gone": "Karta prywatna: nic się nie zapisuje. Po zamknięciu karty wszystko znika", "This tab is private already: nothing in it is saved": "Ta karta już jest prywatna: nic się w niej nie zapisuje", "Suspend works once the system runs": "Usypianie działa, gdy system już ruszy",
	"Open in another tab": "Otwarte w innej karcie", "Start without the disk": "Uruchom bez dysku", "Close this tab": "Zamknij tę kartę",
	"The data disk (/data) is open in another tab, and only one tab at a time can use it. Without it, this tab keeps its changes in memory only: they are lost when the tab closes.": "Dysk danych (/data) jest otwarty w innej karcie, a używać go może tylko jedna naraz. Bez niego ta karta trzyma zmiany tylko w pamięci: znikną, gdy ją zamkniesz.",
	"Applications": "Aplikacje", "All Applications": "Wszystkie aplikacje", "Places": "Miejsca", "Sleep": "Uśpij", "Restart": "Uruchom ponownie", "Favorites": "Ulubione", "Add to Favorites": "Dodaj do ulubionych", "Remove from Favorites": "Usuń z ulubionych", "Categories": "Kategorie", "Search results": "Wyniki wyszukiwania", "Keep Open": "Nie zamykaj", "No favorites: an app's menu adds one": "Brak ulubionych: dodasz je z menu apki", "Configure Application Launcher…": "Ustawienia menu aplikacji…",
	"Open it again": "Otwórz znowu", "Open them again": "Otwórz znowu",
	"Close Window": "Zamknij okno", "Show Keyboard": "Pokaż klawiaturę", "Size of programs": "Wielkość programów", "Buttons and text in programs, larger for fingers. For the programs you open from now on.": "Przyciski i tekst w programach, większe pod palce. Działa dla programów otwartych od teraz.",
	"Use Offline": "Używaj offline", "Remove Offline Copy": "Usuń kopię offline", "Offline apps": "Apki offline", "Download": "Pobierz", "Another app is being downloaded": "Pobiera się już inna apka", "Remove all": "Usuń wszystkie", "Hold an app's icon (or right-click it) and choose Use Offline: then it starts without a network.": "Przytrzymaj ikonę apki (albo kliknij prawym) i wybierz „Używaj offline”: wtedy uruchomi się bez internetu.",
	"Take a Picture": "Zrób zdjęcie okna", "Record Video": "Nagraj wideo", "Stop Recording": "Zakończ nagrywanie", "Picture": "Zdjęcie okna", "Video": "Wideo", "Of the app": "Z aplikacji", "With sound": "Z dźwiękiem", "Recording": "Nagrywa",
	"Picture saved to your downloads": "Zdjęcie zapisane w pobranych plikach", "Video saved to your downloads": "Wideo zapisane w pobranych plikach", "Recording. The same button stops and saves it": "Nagrywam. Ten sam przycisk kończy i zapisuje",
	"Open a program first: there is no window to take a picture of": "Najpierw otwórz program: nie ma okna, któremu można zrobić zdjęcie", "Open a program first: there is no window to film": "Najpierw otwórz program: nie ma okna do nagrania", "This browser cannot record video": "Ta przeglądarka nie umie nagrywać wideo", "The video came out empty": "Wideo wyszło puste", "The picture could not be made": "Nie udało się zrobić zdjęcia",
	"Gamepad: left stick WASD, right stick mouse, triggers click, A Space, Start Esc": "Pad: lewa gałka WASD, prawa mysz, spusty klikają, A spacja, Start Esc",
	// installer
	"Downloading…": "Pobieram…", "Copying into the system…": "Kopiuję do systemu…", "Preparing…": "Przygotowuję…", "Installing packages…": "Instaluję pakiety…", "Updating package lists…": "Odświeżam listę pakietów…", "Resolving packages…": "Sprawdzam, czego potrzeba…", "Finishing…": "Kończę…", "Finishing an interrupted install…": "Kończę przerwaną instalację…", "Waiting for another install…": "Czekam na inną instalację…", "Log": "Dziennik", "Copy the log": "Skopiuj dziennik",
	// system
	"Overview": "Przegląd", "Resources": "Zasoby", "Resources widget": "Widżet zasobów", "Show resources": "Pokaż zasoby", "Processes": "Procesy", "Errors": "Błędy", "No errors so far.": "Na razie bez błędów.", "Environment": "Środowisko", "Boot": "Start systemu", "Copy diagnostics": "Kopiuj diagnostykę", "Disk": "Dysk", "Emulator": "Emulator", "Monitor in System": "Pokaż w Systemie",
	"busy": "zajęty", "load 1 · 5 · 15": "obciążenie 1 · 5 · 15", "tasks": "zadania", "switches": "przełączenia", "In use": "W użyciu", "Free": "Wolne", "Cache": "Bufor", "used": "zajęte", "cache": "bufor", "free": "wolne", "swap": "wymiana", "read": "odczyt", "write": "zapis", "in": "pobieranie", "out": "wysyłanie", "In": "Pobieranie", "Out": "Wysyłanie", "Read": "Odczyt", "Write": "Zapis",
	"process": "proces", "browser": "przeglądarka", "memory": "pamięć", "saved in this browser": "zapisany w tej przeglądarce", "Mute": "Wycisz", "Idle": "Bezczynny", "Theme and wallpaper…": "Motyw i tapeta…", "Load 1 · 5 · 15 min": "Obciążenie 1 · 5 · 15 min", "Tasks": "Zadania", "No program has the display open.": "Żaden program nie używa ekranu.", "Not loaded": "Niezaładowane",
	"data disk": "dysk danych", "other site data": "inne dane strony", "disk size": "rozmiar dysku", ", at most": ", najwyżej", "up": "od", "booted in": "start w", "resumed in": "wznowiony w", "of": "z",
	"At a glance": "W skrócie", "Today": "Dziś",
};

const groups: Dictionary["groups"] = {
	system: ["System", "Aplikacje tej strony"], android: ["Android", "Android z własnym ekranem i jego aplikacje"], browsers: ["Przeglądarki", "Przeglądarki internetowe w oknach"], websites: ["Strony", "Popularne strony jako aplikacje"],
	internet: ["Internet", "Poczta, czat, pobieranie, wiadomości i VPN"], games: ["Gry", "Akcja, wyścigi, strategie i strzelanki"], puzzles: ["Łamigłówki i planszówki", "Szachy, karty, mahjong, klocki i logika"], office: ["Biuro", "Dokumenty, arkusze, notatki, e-booki i pieniądze"],
	pictures: ["Obrazy", "Rysuj, poprawiaj i oglądaj obrazki i zdjęcia"], media: ["Multimedia", "Muzyka, filmy, radio, nagrywanie i montaż"], learn: ["Szkoła", "Dzienniki, języki, matematyka, mapy i pisanie, także dla dzieci"], shopping: ["Zakupy i wiadomości", "Sklepy, ogłoszenia, jedzenie i wiadomości"],
	utils: ["Pliki i narzędzia", "Pliki, kalkulatory, zegary, hasła i terminale"], retro: ["Retro", "Emulatory, stare przygodówki i automaty"], "terminal-fun": ["Zabawa w terminalu", "Gry i zabawki w terminalu"], agents: ["AI", "Asystenci, agenci do kodowania i lokalne modele"],
	tools: ["Programowanie", "Edytory, Git, kompilatory i języki"], maker: ["Elektronika i 3D", "Arduino i inne płytki, układy, części 3D i druk"], desktop: ["Pulpity", "Całe pulpity, każdy w oknie"], systems: ["Inne systemy", "Programy z Windows, Ubuntu i DOS"],
	servers: ["Serwery", "Serwery WWW, bazy danych i kontenery"], gl: ["Testy grafiki", "Pokazy i testy OpenGL i Vulkana"],
};

const patterns: Dictionary["patterns"] = [
	[/^Terminal (\d+)$/, "Terminal $1"],
	[/^(\d+) CPUs? \(suggested\)$/, (_a, n) => `${plural(n!, "procesor", "procesory", "procesorów")} (zalecane)`],
	[/^(\d+) CPUs?$/, (_a, n) => plural(n!, "procesor", "procesory", "procesorów")],
	[/^(\d+) CPUs?, Web Workers$/, (_a, n) => `${plural(n!, "procesor", "procesory", "procesorów")}, osobne wątki`],
	[/^Running · up (.+)$/, "Działa od $1"], [/^· up (.+)$/, "· od $1"], [/^Auto \((\d+) px\)$/, "Auto ($1 px)"], [/^Auto: (.+)$/, "Auto: $1"],
	[/^Changed: (.+?)\. Applies when you reboot$/, "Zmieniono ustawienia: $1. Działa po ponownym uruchomieniu"], [/^Changed: (.+)$/, "Zmienione: $1"], [/^, changed$/, ", zmienione"],
	[/^Downloading (\d+) of (\d+) packages…$/, "Pobieram pakiety: $1 z $2…"], [/^Installing (\d+) of (\d+) packages…$/, "Instaluję pakiety: $1 z $2…"], [/^Downloading ([\d.]+) of ([\d.]+ \w+)…$/, "Pobieram $1 z $2…"], [/^Downloading ([\d.]+ \w+)…$/, "Pobieram $1…"],
	[/^(.+) copied to ~\/Downloads$/, "$1: wgrane do folderu Downloads"], [/^Copying (.+)… (\d+)%$/, "Wysyłam $1… $2%"], [/^(\d+) files$/, (_a, n) => plural(n!, "plik", "pliki", "plików")], [/^Copied (.+) in the guest$/, "Skopiowano w systemie: $1"], [/^Not (?:saved|copied): (.+)$/, "Nie udało się: $1"],
	[/^(.+): the system is paused; it opens once the system goes on$/, "$1: system jest wstrzymany; otworzy się, gdy ruszy dalej"], [/^(.+): the system did not go on$/, "$1: system nie ruszył dalej"],
	[/^live, every (\d+) s, last (\d+) min$/, "na żywo, co $1 s, ostatnie $2 min"], [/^(.+) used of (.+)$/, "zajęte $1 z $2"], [/^of ([\d.]+ \w+)$/, "z $1"], [/^(\d+) of (\d+)$/, "$1 z $2"], [/^([\d.]+ \w+) of ([\d.]+ \w+)( ·)?$/, "$1 z $2$3"], [/^used (.+)$/, "zajęte $1"], [/^cache ([\d.]+ \w+)$/, "bufor $1"], [/^free ([\d.]+ \w+)$/, "wolne $1"],
	[/^data disk ([\d.]+ \w+)$/, "dysk danych $1"], [/^other site data ([\d.]+ \w+)$/, "inne dane strony $1"], [/^, at most (.+)$/, ", najwyżej $1"], [/^disk size (.+), at most (.+)$/, "rozmiar dysku $1, najwyżej $2"],
	[/^The browser limits how much this site may store, so the data disk can be at most (.+) here: the quota less the site's other data\.$/, "Przeglądarka ogranicza miejsce dla tej strony, więc dysk danych może mieć tu najwyżej $1."],
	[/^Open last time: (.+)$/, "Ostatnio otwarte: $1"],
	[/^Use (.+) offline\?$/, "Używać offline: $1?"], [/^(.+) are downloaded and kept in this browser\. Then the system and this app start without a network\. The next apps take less: they share most of it\.$/, "Pobierze się $1 i zostanie w tej przeglądarce. Potem system i ta apka uruchomią się bez internetu. Następne apki zajmą mniej, bo większość jest wspólna."],
	[/^(.+): downloading for offline use\. Settings, Storage shows how far it is$/, "$1: pobieram do użytku offline. Postęp widać w Ustawieniach, w sekcji „Pamięć na dane”"], [/^(.+) is ready for offline use$/, "$1: gotowe do użytku offline"], [/^(.+) was not downloaded: (.+)$/, "$1: nie udało się pobrać: $2"], [/^Downloading (.+): (\d+)%$/, "Pobieram: $1, $2%"], [/^They take (.+)$/, "Zajmują $1"],
	[/^Off: (.+)$/, "Wył.: $1"], [/^Photo by (.+) on Unsplash$/, "Zdjęcie: $1, Unsplash"], [/^Photo by (.+)$/, "Zdjęcie: $1"], [/^Close (.+)$/, "Zamknij: $1"], [/^Slow to start \(about (\d+) min\)\. (.+)$/, "Wolno startuje (ok. $1 min). $2"],
	[/^(.+): window menu$/, "$1: menu okna"], [/^Page (\d+)$/, "Strona $1"],
];

const apps = Object.fromEntries(appsText.trim().split("\n").map((l) => { const i = l.indexOf("|"); return [l.slice(0, i), l.slice(i + 1)] as const; }));

export default { texts, patterns, apps, groups } satisfies Dictionary;
