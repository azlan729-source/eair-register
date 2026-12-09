# EAIR Register

Live app: https://azlan729-source.github.io/eair-register/

A free web app for writing an **Environmental Aspects and Impacts Register (EAIR)** for construction sites. It runs entirely in your browser, in English or Bahasa Melayu, and is the sister app of the [HIRARC Generator](https://github.com/azlan729-source/hirarc-generator).

You don't need to sign up or install anything. What you type stays on your device.

> This tool helps you draft a register. A competent person still has to review and approve it before it's used. The aspect library is general starting text and may not fit your site, so check it against your permits and the current law. Nothing here is legal advice.

[BM di bawah](#bahasa-melayu)

## What it does

- Each entry covers the activity, the environmental aspect, its impact (adverse or beneficial), the operational condition (N / AB / E) and the compliance obligation.
- Pick Likelihood **A–E** and Severity **1–5** and you get a risk code such as **C3**, plus a risk category: Low, Medium, High or Very High.
- **Significant (Y/N)** is worked out for you. An entry is significant when any of these applies:
  1. the risk category is Medium or above
  2. a compliance obligation applies
  3. there is a valid complaint or concern

  The app also shows which of these made the entry significant.
- The **aspect library** has 29 common construction entries, among them erosion, silt, slurry, dust, black smoke, noise, scheduled waste and spills. Each comes with impacts, legal pointers and control measures in English and Bahasa Melayu. Likelihood and severity are always left blank for you to decide.
- **Export Excel** follows the EAIR Register Template layout and gives you two sheets:
  - **EAIR Form**: logo box and title, PROJECT / DETAILS, Risk Identification / Risk Assessment and sign-off, on A3 landscape. Entries with the same description are grouped under one No., as in the template.
  - **Evaluation Guide**: the likelihood and severity tables, the coloured risk matrix and the significance rules.
- **Print / PDF** uses the same layout, and **Export JSON** lets you back up a register.

## How to use it

1. Fill in the project details and the sign-off names.
2. Press **Add from library** and pick the aspects that fit your activity, or add a blank entry.
3. Edit the text to fit your site, then choose L and S.
4. Give every aspect of one activity the same description, so they're grouped under one No. in the export.
5. Tick **Valid complaint** if there is one. The compliance box is ticked for you when a library entry has a legal reference; untick it if it doesn't apply.
6. Export Excel, or print / save as PDF. Use **Export JSON** to keep a backup, because clearing your browser data deletes saved work.

> Opened the link from LinkedIn, Facebook or Instagram? Those apps use their own built-in browser, which blocks downloads and printing. Tap ⋯ or ⋮ at the top, choose **Open in browser**, then export again. Exported files go to your Downloads folder.

## Privacy

There are no accounts, cookies or tracking, and the page doesn't send your data anywhere. Registers are kept in your browser's local storage, on this device only.

Exported files contain your project details. Don't upload them anywhere public.

## For developers

The app is plain HTML, CSS and JavaScript, with no framework, build step or dependencies. Open `index.html` to run it. To run the tests:

```
node tests/run-tests.js
```

```
index.html           App page
css/styles.css       Screen and print styles (A4 landscape)
js/data/matrix.js    L A–E × S 1–5 matrix, categories, significance rules
js/data/library.js   Aspect library (EN + BM)
js/i18n.js           Interface text (EN + BM)
js/model.js          Risk and significance logic, validation, local storage
js/xlsx.js           Formatted Excel export (no library)
js/app.js            UI wiring
tests/run-tests.js   Logic tests
```

With every release, bump the `?v=` number on the CSS and JS links in `index.html`, so browsers don't mix old and new files.

## License

[MIT](LICENSE). Built with help from Claude Code.

---

## Bahasa Melayu

Daftar EAIR ialah aplikasi web percuma untuk menyediakan Daftar Aspek dan Impak Alam Sekitar bagi tapak pembinaan. Boleh digunakan dalam BM atau English.

Tak perlu daftar atau pasang apa-apa. Apa yang anda isi kekal dalam peranti anda sendiri.

### Apa yang ada

- Pilih Kemungkinan **A–E** dan Keterukan **1–5**, dan anda akan dapat kod risiko (cth. **C3**) serta kategori risiko: Rendah, Sederhana, Tinggi atau Sangat Tinggi.
- **Signifikan (Y/N)** dikira secara automatik. Ia jadi Y jika kategori risiko Sederhana atau lebih, ada obligasi pematuhan, atau ada aduan yang sah.
- Pustaka 29 aspek biasa dalam BM dan BI, lengkap dengan impak, rujukan undang-undang dan langkah kawalan. Nilai L dan S tetap anda yang tentukan.
- **Eksport Excel** menghasilkan borang EAIR yang siap diformat. Boleh juga cetak / simpan PDF dan buat sandaran JSON.

Data disimpan dalam pelayar anda sahaja. Ini alat bantuan sahaja. Setiap daftar mesti disemak dan diluluskan oleh orang yang kompeten sebelum digunakan, dan alat ini bukan nasihat undang-undang.
