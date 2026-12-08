/*
 * EN / BM text and a small translate helper. apply(root) fills data-i18n, data-i18n-placeholder,
 * data-i18n-title and data-i18n-aria attributes.
 * Browser global: EairI18n. Node: module.exports.
 */
var EairI18n = (function () {
  "use strict";

  var LANGS = ["en", "ms"];
  var STORAGE_KEY = "eair.lang";

  var EN = {
    "app.title": "EAIR Register",
    "app.subtitle": "Environmental aspects and impacts register",
    "app.skip": "Skip to register",
    "app.language": "Language",
    "common.close": "Close",
    "toolbar.label": "Register actions",
    "toolbar.new": "New",
    "toolbar.saved": "Saved registers",
    "toolbar.print": "Print / PDF",
    "toolbar.exportXlsx": "Export Excel",
    "toolbar.exportJson": "Export JSON",
    "toolbar.importJson": "Import JSON",
    "inapp.title": "Open this page in your browser",
    "inapp.body": "You opened this link inside an app such as LinkedIn, Facebook or Instagram. Its built-in browser blocks downloads and Print / PDF. Tap ⋯ or ⋮ at the top and choose “Open in browser”.",
    "header.heading": "Project details",
    "header.project": "Project",
    "header.projectPh": "e.g. Construction of 3-storey office block, Lot 123",
    "header.activity": "Activity",
    "header.activityPh": "e.g. Bored piling works",
    "header.refNo": "Reference No.",
    "header.refNoPh": "e.g. EAIR-001",
    "header.revisionNo": "Revision No.",
    "header.revisionNoPh": "e.g. 00",
    "header.date": "Date",
    "signoff.heading": "Sign-off",
    "signoff.prepared": "Prepared by",
    "signoff.reviewed": "Reviewed by",
    "signoff.approved": "Approved by",
    "signoff.preparedNote": "ESH Personnel / Engineer / Sub-contractor",
    "signoff.reviewedNote": "ESH Manager / ESH Personnel / Asst. PIC",
    "signoff.approvedNote": "Asst. PIC / Project PIC",
    "signoff.name": "Name",
    "signoff.designation": "Designation",
    "matrix.heading": "Evaluation guide (Likelihood A–E × Severity 1–5)",
    "matrix.likelihood": "Likelihood (L)",
    "matrix.severity": "Severity (S)",
    "matrix.grid": "Risk matrix",
    "matrix.significance": "Significant = Y when ANY of these applies:",
    "matrix.conditions": "Operational condition",
    "sheet.heading": "Register",
    "sheet.rows": "{n} entries",
    "sheet.empty": "No entries yet. Add a blank entry or pick one from the aspect library.",
    "btn.addRow": "Add blank entry",
    "btn.addLibrary": "Add from library",
    "col.no": "No.",
    "col.description": "Description (activity)",
    "col.condition": "Operational condition (N/AB/E)",
    "col.aspect": "Environmental aspect",
    "col.impactType": "Impact type",
    "col.impact": "Environmental impact",
    "col.impactBoth": "Environmental impact (Beneficial / Adverse)",
    "col.obligation": "Compliance obligation",
    "col.likelihood": "Likelihood (L)",
    "col.severity": "Severity (S)",
    "col.risk": "L x S",
    "col.category": "Risk category",
    "col.legal": "Compliance obligation applies",
    "col.complaint": "Valid complaint / concern",
    "col.significant": "Significant (Y/N)",
    "col.controls": "Control measures",
    "group.identification": "Risk identification",
    "group.assessment": "Risk assessment",
    "impact.adverse": "Adverse",
    "impact.beneficial": "Beneficial",
    "cond.N": "N – Normal",
    "cond.AB": "AB – Abnormal",
    "cond.E": "E – Emergency",
    "sig.pending": "Rate L and S",
    "sig.reason.risk": "risk category",
    "sig.reason.legal": "compliance obligation",
    "sig.reason.complaint": "complaint",
    "sig.because": "Because of: {list}",
    "select.none": "–",
    "row.label": "Entry {n}",
    "row.moveUp": "Move up",
    "row.moveDown": "Move down",
    "row.duplicate": "Duplicate",
    "row.delete": "Delete",
    "row.confirmDelete": "Delete entry {n}?",
    "lib.title": "Aspect library",
    "lib.search": "Search aspects",
    "lib.all": "All",
    "lib.add": "Add",
    "lib.note": "Generic starting text adapted from a construction EAIR template. Check it against your site, permits and current law. L and S are left for you to rate.",
    "lib.none": "No matching aspects.",
    "saved.title": "Saved registers",
    "saved.open": "Open",
    "saved.delete": "Delete",
    "saved.empty": "Nothing saved yet.",
    "saved.untitled": "Untitled register",
    "saved.current": "Open now",
    "saved.confirmDelete": "Delete “{name}”? This can't be undone.",
    "confirm.new": "Start a new register? The current one stays in Saved registers.",
    "status.saved": "Saved",
    "status.error": "Not saved",
    "toast.exported": "{file} downloaded.",
    "toast.exportError": "Export failed. Try again.",
    "toast.inAppExport": "Downloads are usually blocked inside this app. If you can't find {file}, tap ⋯ or ⋮ at the top, choose “Open in browser” and export again.",
    "toast.importOk": "Register imported.",
    "toast.importInvalid": "Can't import: not an EAIR JSON file.",
    "toast.importVersion": "Can't import: unsupported file version.",
    "toast.importTooLarge": "Can't import: file too big.",
    "toast.importTooManyRows": "Can't import: more than 500 entries.",
    "toast.importRead": "Can't import: couldn't read the file.",
    "toast.storageError": "Couldn't save. Browser storage is full or turned off. Export JSON so you don't lose your work.",
    "toast.newAssessment": "New register started.",
    "toast.opened": "Register opened.",
    "toast.deleted": "Register deleted.",
    "toast.rowLimit": "Entry limit reached ({n}).",
    "toast.libAdded": "Added: {name}",
    "footer.disclaimer": "Helper tool only. A competent person must review and approve the register. Not legal advice.",
    "footer.privacy": "Saved in this browser only. Export JSON to back up or move to another device.",
    "xlsx.formTitle": "ENVIRONMENTAL ASPECTS AND IMPACTS REGISTER",
    "xlsx.legend": "Risk matrix (L × S)",
    "xlsx.page": "Page {p} of {n}",
    "xlsx.significance": "Significant (Y) when: 1) risk category Medium or above, 2) a compliance obligation applies, or 3) there is a valid complaint."
  };

  var MS = {
    "app.title": "Daftar EAIR",
    "app.subtitle": "Daftar aspek dan impak alam sekitar",
    "app.skip": "Langkau ke daftar",
    "app.language": "Bahasa",
    "common.close": "Tutup",
    "toolbar.label": "Tindakan daftar",
    "toolbar.new": "Baharu",
    "toolbar.saved": "Daftar tersimpan",
    "toolbar.print": "Cetak / PDF",
    "toolbar.exportXlsx": "Eksport Excel",
    "toolbar.exportJson": "Eksport JSON",
    "toolbar.importJson": "Import JSON",
    "inapp.title": "Buka halaman ini dalam browser",
    "inapp.body": "Anda membuka pautan ini di dalam app seperti LinkedIn, Facebook atau Instagram. Browser dalaman app itu menyekat muat turun dan Cetak / PDF. Tekan ⋯ atau ⋮ di atas dan pilih “Open in browser” (Buka dalam browser).",
    "header.heading": "Maklumat projek",
    "header.project": "Projek",
    "header.projectPh": "cth. Pembinaan blok pejabat 3 tingkat, Lot 123",
    "header.activity": "Aktiviti",
    "header.activityPh": "cth. Kerja cerucuk gerek",
    "header.refNo": "No. Rujukan",
    "header.refNoPh": "cth. EAIR-001",
    "header.revisionNo": "No. Semakan",
    "header.revisionNoPh": "cth. 00",
    "header.date": "Tarikh",
    "signoff.heading": "Pengesahan",
    "signoff.prepared": "Disediakan oleh",
    "signoff.reviewed": "Disemak oleh",
    "signoff.approved": "Diluluskan oleh",
    "signoff.preparedNote": "Personel ESH / Jurutera / Subkontraktor",
    "signoff.reviewedNote": "Pengurus ESH / Personel ESH / Pen. PIC",
    "signoff.approvedNote": "Pen. PIC / PIC Projek",
    "signoff.name": "Nama",
    "signoff.designation": "Jawatan",
    "matrix.heading": "Panduan penilaian (Kemungkinan A–E × Keterukan 1–5)",
    "matrix.likelihood": "Kemungkinan (L)",
    "matrix.severity": "Keterukan (S)",
    "matrix.grid": "Matriks risiko",
    "matrix.significance": "Signifikan = Y jika MANA-MANA berikut berlaku:",
    "matrix.conditions": "Keadaan operasi",
    "sheet.heading": "Daftar",
    "sheet.rows": "{n} entri",
    "sheet.empty": "Belum ada entri. Tambah entri kosong atau pilih daripada pustaka aspek.",
    "btn.addRow": "Tambah entri kosong",
    "btn.addLibrary": "Tambah dari pustaka",
    "col.no": "No.",
    "col.description": "Keterangan (aktiviti)",
    "col.condition": "Keadaan operasi (N/AB/E)",
    "col.aspect": "Aspek alam sekitar",
    "col.impactType": "Jenis impak",
    "col.impact": "Impak alam sekitar",
    "col.impactBoth": "Impak alam sekitar (Bermanfaat / Buruk)",
    "col.obligation": "Obligasi pematuhan",
    "col.likelihood": "Kemungkinan (L)",
    "col.severity": "Keterukan (S)",
    "col.risk": "L x S",
    "col.category": "Kategori risiko",
    "col.legal": "Obligasi pematuhan terpakai",
    "col.complaint": "Aduan / kebimbangan sah",
    "col.significant": "Signifikan (Y/N)",
    "col.controls": "Langkah kawalan",
    "group.identification": "Pengenalpastian risiko",
    "group.assessment": "Penilaian risiko",
    "impact.adverse": "Buruk",
    "impact.beneficial": "Bermanfaat",
    "cond.N": "N – Normal",
    "cond.AB": "AB – Tidak normal",
    "cond.E": "E – Kecemasan",
    "sig.pending": "Nilai L dan S",
    "sig.reason.risk": "kategori risiko",
    "sig.reason.legal": "obligasi pematuhan",
    "sig.reason.complaint": "aduan",
    "sig.because": "Sebab: {list}",
    "select.none": "–",
    "row.label": "Entri {n}",
    "row.moveUp": "Naik",
    "row.moveDown": "Turun",
    "row.duplicate": "Salin",
    "row.delete": "Padam",
    "row.confirmDelete": "Padam entri {n}?",
    "lib.title": "Pustaka aspek",
    "lib.search": "Cari aspek",
    "lib.all": "Semua",
    "lib.add": "Tambah",
    "lib.note": "Teks permulaan umum yang diadaptasi daripada templat EAIR pembinaan. Semak dengan tapak, permit dan undang-undang semasa anda. L dan S perlu dinilai sendiri.",
    "lib.none": "Tiada aspek yang sepadan.",
    "saved.title": "Daftar tersimpan",
    "saved.open": "Buka",
    "saved.delete": "Padam",
    "saved.empty": "Belum ada yang disimpan.",
    "saved.untitled": "Daftar tanpa tajuk",
    "saved.current": "Sedang dibuka",
    "saved.confirmDelete": "Padam “{name}”? Tindakan ini tak boleh dibatalkan.",
    "confirm.new": "Mula daftar baharu? Daftar semasa kekal dalam Daftar tersimpan.",
    "status.saved": "Disimpan",
    "status.error": "Tidak disimpan",
    "toast.exported": "{file} dimuat turun.",
    "toast.exportError": "Eksport gagal. Cuba lagi.",
    "toast.inAppExport": "Muat turun biasanya disekat dalam app ini. Jika {file} tiada, tekan ⋯ atau ⋮ di atas, pilih “Open in browser” dan eksport semula.",
    "toast.importOk": "Daftar diimport.",
    "toast.importInvalid": "Tak boleh import: bukan fail JSON EAIR.",
    "toast.importVersion": "Tak boleh import: versi fail tak disokong.",
    "toast.importTooLarge": "Tak boleh import: fail terlalu besar.",
    "toast.importTooManyRows": "Tak boleh import: lebih 500 entri.",
    "toast.importRead": "Tak boleh import: fail tak dapat dibaca.",
    "toast.storageError": "Tak dapat simpan. Storan browser penuh atau dimatikan. Eksport JSON supaya kerja tak hilang.",
    "toast.newAssessment": "Daftar baharu dimulakan.",
    "toast.opened": "Daftar dibuka.",
    "toast.deleted": "Daftar dipadam.",
    "toast.rowLimit": "Had entri dicapai ({n}).",
    "toast.libAdded": "Ditambah: {name}",
    "footer.disclaimer": "Alat bantuan sahaja. Orang yang kompeten mesti menyemak dan meluluskan daftar ini. Bukan nasihat undang-undang.",
    "footer.privacy": "Disimpan dalam browser ini sahaja. Eksport JSON untuk sandaran atau pindah ke peranti lain.",
    "xlsx.formTitle": "DAFTAR ASPEK DAN IMPAK ALAM SEKITAR",
    "xlsx.legend": "Matriks risiko (L × S)",
    "xlsx.page": "Muka surat {p} / {n}",
    "xlsx.significance": "Signifikan (Y) jika: 1) kategori risiko Sederhana atau lebih, 2) obligasi pematuhan terpakai, atau 3) ada aduan yang sah."
  };

  var Matrix = (typeof EAIR_MATRIX !== "undefined") ? EAIR_MATRIX
    : (typeof require === "function" ? require("./data/matrix.js") : null);
  if (Matrix) {
    Matrix.categories.forEach(function (c) { EN["cat." + c.key] = c.label.en; MS["cat." + c.key] = c.label.ms; });
  }

  var dict = { en: EN, ms: MS };
  var current = "en";

  function isLang(l) { return LANGS.indexOf(l) !== -1; }

  function t(key, vars, lang) {
    var l = isLang(lang) ? lang : current;
    var s = Object.prototype.hasOwnProperty.call(dict[l], key) ? dict[l][key]
      : (Object.prototype.hasOwnProperty.call(EN, key) ? EN[key] : key);
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, name) {
        return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m;
      });
    }
    return s;
  }

  function setLang(l) { if (isLang(l)) current = l; }
  function getLang() { return current; }

  function detect(stored, navLang) {
    if (isLang(stored)) return stored;
    return /^ms|^id/i.test(navLang || "") ? "ms" : "en";
  }
  function loadStoredLang() { try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } }
  function storeLang(l) { try { localStorage.setItem(STORAGE_KEY, l); } catch (e) { /* ignore */ } }

  function apply(root) {
    var r = root || document;
    r.querySelectorAll("[data-i18n]").forEach(function (n) { n.textContent = t(n.getAttribute("data-i18n")); });
    r.querySelectorAll("[data-i18n-placeholder]").forEach(function (n) { n.setAttribute("placeholder", t(n.getAttribute("data-i18n-placeholder"))); });
    r.querySelectorAll("[data-i18n-title]").forEach(function (n) { n.setAttribute("title", t(n.getAttribute("data-i18n-title"))); });
    r.querySelectorAll("[data-i18n-aria]").forEach(function (n) { n.setAttribute("aria-label", t(n.getAttribute("data-i18n-aria"))); });
  }

  return { LANGS: LANGS, dict: dict, t: t, setLang: setLang, getLang: getLang, detect: detect,
    loadStoredLang: loadStoredLang, storeLang: storeLang, apply: apply };
}());

if (typeof module !== "undefined" && module.exports) { module.exports = EairI18n; }
