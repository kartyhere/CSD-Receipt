# CSD Receipt

A small Windows app that prints the GST number, PO number, SR number and PO date on the CSD page, one after another. It was taken out of Business Operations Hub (project 12, CSD Print) to run on its own: no sign-in, one window.

**Latest version: 1.0.8.** `CHANGES.md` lists what changed in each version, newest first.

## Download

Open the repo's **Releases** page and download `CSD-Receipt-<version>-portable.exe` from the newest release. It is a portable Windows app: no installer, just run it. Your GST number, printer and Printed list stay in the app's own data folder, so a new version opens with them.

## License key

- On first start the app asks for a license key (it starts with CSD-; ask Karthik for one). The key is checked online once and then locked to this computer; a different computer needs a new key.
- After that the key is checked without internet and renewed online once a day. Each start also checks it online once in the background. It keeps working offline for up to 7 days, but never past the key's own end date.
- Key Admin can make 1 day and 1 week keys for trials. A key that ends or is cancelled while the app is open is noticed within a minute: the app hides its window and shows the key window. A new key brings the window back; closing the key window closes the app.
- A reinstall, or a deleted license file, finds the key again: the app asks the key server whether a key is already active on this computer and opens without the key being typed again. The key window has Check again.

## Using it

1. Type the GST number once. It is hidden on screen (Show / Hide) and remembered on this computer. Leave it empty for no GST line.
2. Type **PO Num**, Enter, **SR Num**, Enter, and check **PO Date**. It prints as `22-SEP-26`.
3. Enter on the date, or **Ctrl+P**, opens the print preview. It shows the whole A4 page as it will print, with **Copies** and **Printer** (the last one used, else the Windows default). If Windows lists no printer there, **Windows print dialog…** is chosen and the normal Windows dialog opens to pick one. **Enter** prints, **Esc** goes back, and **Save PDF** writes the same page.
4. After printing, PO Num and SR Num are emptied and the cursor is back in PO Num. The date and GST number stay.
5. **Printed** (Alt+2) lists every print. Up / Down and Enter put the numbers back in the form.

## The page

Copied from `CSD_DATE.docx` and checked by measuring a printed PDF against the document. Every character is within 0.4 pt.

| | |
|---|---|
| Paper | A4, margins 0.5" (36 pt) on all sides |
| Font | Courier New, bold, single line spacing, no space after (Word "No Spacing") |
| Line 1 | `GST NO : <number>`, 14 pt, starts 0.5" in from the left margin |
| Lines 2–4 | `PO Num: <tab><number>`, `SR Num: <tab><number>`, `PO Date:<date>`, 11 pt, ending on the right margin. The tab is Word's 0.5" default stop: 19.2 pt after the 8-character label. |

The page must print in **Courier New Bold**. Before every print and PDF, the app makes the page into a PDF in memory and reads back the fonts in it. If they are not Courier New Bold, it prints nothing and says Courier New is missing. Courier New comes with Windows and is not bundled; Microsoft does not allow it to be copied.

Layout code: `src/layout.js` (the four lines, date format, tab width) and `src/sheet.css` (sizes in points). Do not change sizes or positions without measuring a printed PDF.

## Look

The window uses Business Operations Hub's shared project look (stylesheets and fonts copied unchanged; see `DESIGN-LANGUAGE.txt`). Dark by default, with a sun / moon switch in the title bar.

## Size

The .exe is mostly Electron (Chromium and Node). The app's own code is about 45 KB. Only the English language pack is included.

## Where things are kept

`%APPDATA%\CSD Receipt\csd-receipt.dat` (shown in the sidebar under Data file) is CSD Receipt's own data file, separate from BOH. It holds the GST number, last PO date, last printer and the Printed list. It is sealed with Windows' own protection (Electron safeStorage). The GST number is never written to the Printed list or into the PDF's file details. Nothing else is sent anywhere: the only internet use is the license key check, from the app's main process (the key, the app's name and version, the computer's name and a fingerprint of its Windows id). The page itself blocks every web request, permission, download and new window.

## Build and test

```
npm ci
npm test                       # layout, date, tab and font-check unit tests
npm run privacy                # fails if a GSTIN, PAN, TAN or Aadhaar number is in the project
xvfb-run -a node_modules/.bin/electron --no-sandbox --disable-gpu test/app-electron-smoke.cjs   # whole flow, prints to PDF
npm start                      # run from source
```

A push to `main` makes GitHub Actions build `CSD-Receipt-<version>-portable.exe` (Actions › latest run › Artifacts). A commit with `[skip ci]` in its message (like README-only changes) builds nothing. When the version in `package.json` has no release yet, the same run publishes it on the repo's Releases page (tag `v<version>`, notes from `CHANGES.md`) with the .exe attached.

The window test runs on Linux, which has no Courier New. It stands in Liberation Mono (same letter widths) through `CSDRECEIPT_TEST_FONT` / `CSDRECEIPT_TEST_FONT_PS`, and writes PDFs instead of printing through `CSDRECEIPT_TEST_PDF_DIR`. These settings are ignored in the packaged app.
