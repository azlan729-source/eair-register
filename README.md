# EAIR Register

A free, browser-based **Environmental Aspects and Impacts Register (EAIR)** for construction sites. It's the sister app of the [HIRARC Generator](https://github.com/azlan729-source/hirarc-generator).

**[Open the live app](https://azlan729-source.github.io/eair-register/)**

[BM di bawah](#bahasa-melayu)

## What it does

- List each activity with its environmental aspect, its impact (adverse or beneficial), the operational condition (N / AB / E) and the compliance obligation.
- Rate Likelihood **A–E** × Severity **1–5**. You get a risk code such as **C3** and a risk category: Low, Medium, High or Very High.
- **Significant (Y/N)** is worked out for you. It's Y when any of these applies:
  1. the risk category is Medium or above
  2. a compliance obligation applies
  3. there is a valid complaint or concern

  The app also shows which of these made an entry significant.
- Start faster with the **aspect library**: 29 generic construction entries (erosion, silt, slurry, dust, black smoke, noise, scheduled waste, spills and more), each with impacts, legal pointers and control measures in English and Bahasa Melayu.
- **Export Excel** follows the EAIR Register Template layout:
  - the **EAIR Form** sheet: logo box and title, PROJECT / DETAILS, Risk Identification / Risk Assessment, sign-off. Entries with the same description are grouped under one No., like the template. A3 landscape.
  - an **Evaluation Guide** sheet with the likelihood and severity tables, the coloured risk matrix and the significance rules.

  **Print / PDF** uses the same layout. JSON backup is there too.
- Works in English and Bahasa Melayu.

## How to use

1. Fill in the project details and sign-off names.
2. Press **Add from library** and pick the aspects that fit your activity, or add a blank entry.
3. Change the text to fit your site, then rate L and S.
4. Use the same description for every aspect of one activity so they group under one No. in the export. Tick **Valid complaint** if there is one. The compliance box is ticked for you when a library entry has a legal reference. Untick it if it doesn't apply.
5. Export Excel, or print / save as PDF. Use **Export JSON** for a backup.

> Opened the link from LinkedIn, Facebook or Instagram? Those apps use their own built-in browser, which blocks downloads and printing. Tap ⋯ or ⋮ at the top, choose **Open in browser**, then export again. Exported files go to your Downloads folder.

## Privacy

There are no accounts, cookies or tracking, and the page doesn't send your data anywhere. Registers are kept in your browser's local storage, on this device only. Exported files contain your project details, so don't upload them to a public place.

## Disclaimer

This is a helper tool. The library is generic starting text, so check it against your site, permits and the current law. A competent person must review and approve the register. Not legal advice.

## For developers

Plain HTML, CSS and JavaScript, with no build step and no dependencies.

```
index.html           page
css/styles.css       styles (screen + A4 landscape print)
js/data/matrix.js    L A–E × S 1–5 matrix, categories, significance rules
js/data/library.js   aspect library (EN + BM)
js/i18n.js           EN / BM text
js/model.js          risk + significance logic, validation, local storage
js/xlsx.js           formatted Excel export (no library)
js/app.js            user interface
tests/run-tests.js   node tests/run-tests.js
```

Bump the `?v=` number on the CSS/JS links in `index.html` with every release, so browsers don't mix old and new files.

MIT licence.

---

## Bahasa Melayu

**Daftar EAIR** ialah aplikasi percuma dalam browser untuk menyediakan Daftar Aspek dan Impak Alam Sekitar bagi tapak pembinaan.

- Nilai Kemungkinan **A–E** × Keterukan **1–5**. Anda akan dapat kod risiko (cth. **C3**) dan kategori risiko: Rendah, Sederhana, Tinggi atau Sangat Tinggi.
- **Signifikan (Y/N)** dikira secara automatik. Ia jadi Y jika kategori risiko Sederhana atau lebih, ada obligasi pematuhan, atau ada aduan yang sah.
- Ada pustaka aspek umum dalam BM dan BI, lengkap dengan impak, rujukan undang-undang dan langkah kawalan.
- **Eksport Excel** menghasilkan borang EAIR yang siap diformat. Boleh juga cetak / simpan PDF dan buat sandaran JSON.

Data disimpan dalam browser anda sahaja. Alat bantuan sahaja, jadi orang yang kompeten mesti menyemak dan meluluskan daftar ini.
