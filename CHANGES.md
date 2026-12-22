# 1.0.8 — The license key is checked while the app is open, and found again after a reinstall

- Key Admin can now make 1 day and 1 week keys for trials (karty, 16 Dec 2026). A key that ends while the app is open is now noticed within a minute: the app hides its window and shows the key window. A new key brings the window back; closing the key window closes the app. Before, it was noticed only at the next start.
- A cancelled key is noticed the same way after the next online check. Each start now checks the key online once in the background; offline, the app opens as before.
- The 7 offline days never reach past a key's end, so a short key stops on time without internet too.
- If the license file on a computer is deleted or the app is reinstalled, the app asks the key server whether a key is already active on this computer and opens without the key being typed again. The key window has Check again.
- `src/license/` copied unchanged from the AuthApp repo (the same copy Bank Receipt Check uses).
- Checked: unit tests (new: a 1 day key stops on time offline) and the privacy scan. Not checked here: the window test and the .exe on Windows.

# 1.0.7 — License keys

- On first start the app asks for a license key (it starts with CSD-). Ask Karthik for one. The key is checked online once and then locks to this computer; a different computer needs a new key.
- After that the license is checked without internet and renewed online once a day while the app is used. It keeps working offline for up to 7 days. A cancelled or ended key stops the app at the next renewal.
- The only internet use is this key check (the key, the app's name and version, the computer's name and a fingerprint of its Windows id). It goes out from the app's main process; the page itself still can't reach anything online.
- A second start while the key window is open doesn't open the main window past it.
- Keys are made in Key Admin (Karthik's phone), served by the license server in Supabase. The key window is the same as Bank Receipt Check's (`src/license/`, copied from the AuthApp repo).
- Checked: unit tests and the privacy scan. Not checked here: the window test and the .exe on Windows.

# 1.0.6 — New logo: CSD

- Karthik chose logo C out of four options: the letters CSD in bold monospace on BOH's dark green (#0E3B2E), with a mint (#3FDC9F) underline.
- Used for the app icon (.exe, taskbar, window) in `build/icon.ico` (16 to 256 px) and in the sidebar (`src/icon.png`). At 32 px and below the letters are drawn larger so they stay readable.
- The letters are drawn as an image (Liberation Mono Bold, since this machine has no Courier New), so the icon looks the same on every PC. The printed page is unchanged.

# 1.0.5 — Own data folder, set in the code and shown in the window

- Karthik asked that CSD Receipt has its own database. It already kept everything in its own file, separate from BOH: `%APPDATA%\CSD Receipt\csd-receipt.dat`, sealed with Windows' protection, holding the GST number, last date, last printer and the Printed list.
- The folder name used to come from an Electron default, so a run from source would have used a different folder (`csd-receipt`). It is now set in the code: always `%APPDATA%\CSD Receipt`, never BOH's folder.
- The sidebar shows where the data file is ("Data file").
- Checked by running: unit tests, the window test (data file shown), and a plain run from source (data folder "CSD Receipt"). Not checked: the .exe on Windows.

# 1.0.4 — Test fix for the Windows build

- The 1.0.3 build stopped at the tests. One check used Linux-style paths (`/home/...`), which mean nothing on the Windows build machine. That check now says it is Linux-style. The Windows-style address checks passed there, on real Windows.
- App code is the same as 1.0.3.
- From now on changes are pushed without asking (Karthik's instruction; CLAUDE.md updated).

# 1.0.3 — Fix: "This window is not allowed to do that"

- Karthik's 1.0.1 .exe showed "This window is not allowed to do that." when printing. The app checks that every request comes from its own page. 1.0.0–1.0.2 compared the page address as text with an address built by the app. The portable .exe runs from the Windows temp folder, and there the two can be written differently (short names like `KARTHI~1`, letter case, escaping). Every request was then refused: printing, and also reading the printer list. So the earlier "No printer found" most likely had the same cause.
- The page is now recognised by its file path, the way BOH does it (`src/pages.cjs`, used for requests and for navigation). The window and frame checks are unchanged.
- If the printer list cannot be read, the pop-up now shows the real reason instead of only "Windows did not list any printer".
- Checked by running: unit tests with Windows-style addresses (short name, other letter case, escaped `~`, spaces and brackets; and outside or wrong pages refused), and the whole window test run from folders named with spaces, brackets, `#`, `ü` and `KARTHI~1`. Not checked: the .exe on Karthik's PC.
- Found while testing: on this Linux test machine, Electron cannot load the app's bridge from a folder with non-English letters unless the system language is UTF-8. Windows is always fine here; the tests now set `LANG=C.UTF-8`.

# 1.0.2 — BOH look, and a smaller .exe

- Look copied from Business Operations Hub (DESIGN-LANGUAGE.txt), as Karthik asked. The window now uses BOH's shared project stylesheets unchanged: `shell.css` (BOH `servicepay/styles.css`), `uniform-green-theme.css`, `suite-motion.css`, `suite-icons.css`, `suite-polish.css`, `appearance.js` and the bundled fonts (Archivo, Inter, Geist Mono).
  - The result matches CSD Print as it looked in BOH: sidebar with numbered sections, title card, bordered panels, mono labels and an inverted active section.
  - Dark is the default, and a sun / moon switch sits in the title bar. The choice is remembered.
  - `styles.css` holds only what is specific to CSD Receipt. `DESIGN-LANGUAGE.txt` is BOH's design note, with a header saying the copied files are not edited here.
- The printed page is unchanged: it uses only `sheet.css`.
- Size: Karthik asked whether the app really takes 81 MB of code. It does not. CSD Receipt's own code is 43 KB (about 0.05 % of the .exe). The rest is Electron (Chromium and Node), which every Electron app carries.
  - Electron includes 55 language packs (44 MB uncompressed) for its built-in menus and messages. The app now keeps only English (`electronLanguages: ["en-US"]`). The unpacked app shrinks from 284 MB to 241 MB, and the .exe should be roughly 10 MB smaller.
- Checked by running: unit tests, the window test (same flow and same PDF), and a Linux test package (only en-US.pak left). Not checked: the new .exe size (the GitHub build will show it) and the look on Windows.

# 1.0.1 — Printer list fix: Windows print dialog when no printer is found

- Karthik saw "No printer found" in the print pop-up, although BOH's Invoice Clearing prints fine. Invoice Clearing opens the Windows print dialog and never asks Electron for the printer list; CSD Receipt did ask, and on his PC Electron's list came back empty.
- If Electron's list is empty, the app now asks Windows directly (`Get-CimInstance Win32_Printer`, no window shown, 10 s limit).
- The Printer list always ends with **Windows print dialog…**. It is chosen automatically when no printer is found, with a note saying why. Print then opens the normal Windows dialog with the copies filled in; the printer is chosen there, as in Invoice Clearing. The choice is remembered like a printer.
- Cancelling the Windows dialog prints nothing, records nothing and keeps the numbers in the form. If a named printer refuses the page, the message suggests choosing Windows print dialog….
- Checked by running: unit tests and the window test, which now runs with an empty printer list (as on Karthik's PC) and checks that the Windows print dialog is offered and used. Not checked: the Windows dialog itself and a real printer (this machine has neither).

# 1.0.0 — CSD Receipt on its own

- Taken out of Business Operations Hub 1.0.190 (project 12, CSD Print) as a standalone Windows app with its own repository.
- Same page, layout and Courier New check as CSD Print. Character positions in the printed PDF are identical.
- No sign-in and no Hub: one window that opens maximised on the form. Alt+1 / Alt+2 switch between Print and Printed.
- Settings and the Printed list are in `%APPDATA%\CSD Receipt\csd-receipt.dat`, sealed with Electron safeStorage. Nothing is carried over from BOH; the GST number is typed once again.
- Security: messages are taken only from the app's own page in its own window. The printed page has no scripts. Web requests, permissions, downloads, new windows and navigation are blocked.
- Own icon (a receipt on dark green), own tests (`test/layout.test.cjs`, `test/app-electron-smoke.cjs`), privacy scan, and a GitHub Actions workflow that builds `CSD-Receipt-<version>-portable.exe`.
