#!/usr/bin/env node
/*
 * Node test runner (no dependencies): node tests/run-tests.js
 */
"use strict";

var fs = require("fs");
var path = require("path");
var root = path.join(__dirname, "..");
function load(rel) { return require(path.join(root, rel)); }

var M = load("js/data/matrix.js"), L = load("js/data/library.js"), I = load("js/i18n.js");
var Model = load("js/model.js"), X = load("js/xlsx.js");

var results = [];
function test(name, fn) {
  try { fn(); results.push({ name: name, ok: true }); }
  catch (e) { results.push({ name: name, ok: false, error: e.message }); }
}
function ok(v, msg) { if (!v) throw new Error(msg || "expected truthy"); }
function eq(a, b, msg) {
  var x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error((msg ? msg + ": " : "") + x + " !== " + y);
}

// ---------------------------------------------------------------- matrix
test("matrix: all 25 cells match the template's Evaluation Guide", function () {
  var expected = {
    E: ["Medium", "High", "High", "Very High", "Very High"],
    D: ["Low", "Medium", "High", "High", "Very High"],
    C: ["Low", "Low", "Medium", "High", "High"],
    B: ["Low", "Low", "Low", "Medium", "High"],
    A: ["Low", "Low", "Low", "Low", "Medium"]
  };
  Object.keys(expected).forEach(function (l) {
    expected[l].forEach(function (label, i) {
      var r = Model.risk(l, i + 1);
      eq(r.code, l + (i + 1));
      eq(I.t("cat." + r.category, null, "en"), label, "cell " + l + (i + 1));
    });
  });
});

test("matrix: missing or invalid ratings give no code", function () {
  eq(Model.risk(null, 3), { code: null, category: null });
  eq(Model.risk("C", null), { code: null, category: null });
  eq(Model.risk("F", 3), { code: null, category: null });
  eq(Model.risk("c", 3), { code: null, category: null });
  eq(Model.risk("C", 6), { code: null, category: null });
  eq(Model.risk("C", 2.5), { code: null, category: null });
});

// ---------------------------------------------------------------- significance
test("significance: any of risk >= Medium, obligation, complaint gives Y", function () {
  function sig(l, s, legal, complaint) { return Model.significance({ likelihood: l, severity: s, legal: legal, complaint: complaint }); }
  eq(sig("C", 2, false, false), { value: "N", reasons: [] });            // Low
  eq(sig("C", 3, false, false), { value: "Y", reasons: ["risk"] });      // Medium
  eq(sig("E", 5, false, false), { value: "Y", reasons: ["risk"] });      // Very High
  eq(sig("A", 1, true, false), { value: "Y", reasons: ["legal"] });      // Low but law applies
  eq(sig("A", 1, false, true), { value: "Y", reasons: ["complaint"] });
  eq(sig("D", 4, true, true), { value: "Y", reasons: ["risk", "legal", "complaint"] });
  eq(sig(null, null, false, false), { value: null, reasons: [] });       // not rated yet
  eq(sig(null, null, true, false), { value: "Y", reasons: ["legal"] });
});

// ---------------------------------------------------------------- model
test("model: normalize cleans bad input and keeps good input", function () {
  var a = Model.create();
  a.header.project = "P\u0001roject";
  a.header.date = "2026-02-30";
  a.rows = [
    { id: "x", description: "a\r\nb", condition: "E", impactType: "beneficial", likelihood: "c", severity: "3", legal: "yes", complaint: true },
    { id: "x", condition: "Z", impactType: "other", likelihood: "Q", severity: 9 },
    "junk"
  ];
  var res = Model.normalize(a);
  ok(res.ok);
  var n = res.assessment;
  eq(n.header.project, "Project");
  eq(n.header.date, "");
  eq(n.rows.length, 3);
  eq(n.rows[0].description, "a\nb");
  eq([n.rows[0].condition, n.rows[0].impactType, n.rows[0].likelihood, n.rows[0].severity, n.rows[0].legal, n.rows[0].complaint],
     ["E", "beneficial", "C", 3, false, true]);
  eq([n.rows[1].condition, n.rows[1].impactType, n.rows[1].likelihood, n.rows[1].severity], ["N", "adverse", null, null]);
  ok(n.rows[1].id !== "x", "duplicate id replaced");
});

test("model: import accepts only EAIR files and enforces limits", function () {
  var a = Model.create();
  a.rows.push(Model.emptyRow());
  var json = JSON.stringify(a);
  ok(Model.parseImport(json).ok, "own export");
  ok(Model.parseImport("﻿" + json).ok, "BOM tolerated");
  eq(Model.parseImport("{nope").error, "invalid");
  eq(Model.parseImport(JSON.stringify({ schemaVersion: 1, header: {}, rows: [] })).error, "invalid", "HIRARC-like file rejected");
  var v2 = JSON.parse(json); v2.schemaVersion = 2;
  eq(Model.parseImport(JSON.stringify(v2)).error, "version");
  var big = JSON.parse(json); big.rows = new Array(501).fill({});
  eq(Model.parseImport(JSON.stringify(big)).error, "tooManyRows");
});

test("model: storage keys use their own prefix (never the HIRARC app's)", function () {
  Object.keys(Model.KEYS).forEach(function (k) {
    ok(Model.KEYS[k].indexOf("eair.") === 0, k + " must start with eair.");
    ok(Model.KEYS[k].indexOf("hirarc") === -1, k + " must not contain hirarc");
  });
});

test("model: Store saves, lists, gets and removes", function () {
  var mem = {};
  var storage = { getItem: function (k) { return k in mem ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); } };
  var st = new Model.Store(storage);
  var a = Model.create(); a.header.project = "One";
  ok(st.save(a));
  eq(st.currentId(), a.id);
  eq(st.list().length, 1);
  eq(st.get(a.id).header.project, "One");
  ok(st.remove(a.id));
  eq(st.list().length, 0);
  mem[Model.KEYS.assessments] = "{corrupt";
  eq(st.list().length, 0, "corrupt storage reads as empty");
});

test("model: obligation box follows the obligation text, user choice kept otherwise", function () {
  eq(Model.syncLegal("", "EQA 1974", false), true, "text entered -> ticked");
  eq(Model.syncLegal("EQA 1974", "", true), false, "text cleared -> unticked");
  eq(Model.syncLegal("EQA", "EQA 1974", false), false, "editing keeps user's untick");
  eq(Model.syncLegal("", "  ", true), true, "blank to blank keeps choice");
});

test("model: library row prefill ticks the obligation box only when there is an obligation", function () {
  var withLaw = L.filter(function (e) { return e.obligation.en; })[0];
  var noLaw = L.filter(function (e) { return !e.obligation.en; })[0];
  var r1 = Model.rowFromLibrary(withLaw, "ms");
  eq(r1.legal, true);
  eq(r1.likelihood, null);
  eq(r1.aspect, withLaw.aspect.ms);
  eq(Model.rowFromLibrary(noLaw, "en").legal, false);
});

// ---------------------------------------------------------------- library + i18n
test("library: every entry has en+ms text, valid condition and impact type, unique id", function () {
  ok(L.length >= 20, "library size");
  var ids = {};
  L.forEach(function (e) {
    ok(!ids[e.id], "duplicate id " + e.id); ids[e.id] = true;
    ["category", "description", "aspect", "impact", "controls"].forEach(function (f) {
      ok(e[f] && e[f].en.trim() && e[f].ms.trim(), e.id + "." + f + " needs en and ms");
    });
    ok((e.obligation.en === "") === (e.obligation.ms === ""), e.id + ".obligation en/ms both set or both empty");
    ok(Model.CONDITIONS.indexOf(e.condition) !== -1, e.id + " condition");
    ok(Model.IMPACT_TYPES.indexOf(e.impactType) !== -1, e.id + " impactType");
    ok(!("likelihood" in e) && !("severity" in e), e.id + " must not prefill L/S");
    ok(!/viaduct|pier|SBG|kentledge|CADWELD|TMS|segment/i.test(JSON.stringify(e)), e.id + " has project-specific text");
  });
});

test("i18n: en and ms key sets are identical and every key used in the page and app exists", function () {
  eq(Object.keys(I.dict.ms).sort(), Object.keys(I.dict.en).sort());
  var used = {};
  var html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  var re = /data-i18n(?:-placeholder|-title|-aria)?="([^"]+)"/g, m;
  while ((m = re.exec(html))) used[m[1]] = true;
  ["js/app.js", "js/xlsx.js"].forEach(function (f) {
    var src = fs.readFileSync(path.join(root, f), "utf8");
    var r2 = /\bt\("([a-zA-Z]+\.[a-zA-Z.]*[a-zA-Z])"\s*[,)]/g; // literal keys only, not "prefix." + x
    while ((m = r2.exec(src))) used[m[1]] = true;
  });
  var missing = Object.keys(used).filter(function (k) { return !(k in I.dict.en) || !(k in I.dict.ms); });
  eq(missing, [], "missing keys");
});

// ---------------------------------------------------------------- xlsx
test("xlsx: crc32 and escaping", function () {
  eq(X.crc32(new TextEncoder().encode("123456789")), 0xCBF43926);
  eq(X.esc("a<b & \"c\">"), "a&lt;b &amp; &quot;c&quot;&gt;");
  eq(X.esc("x\u0001y\r\nz"), "xy\nz");
});

test("xlsx: layout groups consecutive entries of the same activity, like the template", function () {
  function r(d, a) { var x = Model.emptyRow(); x.description = d; x.aspect = a; return x; }
  var lay = X.layout([r("Drilling", "Noise"), r("drilling ", "Noise"), r("Drilling", "Dust"), r("Casting", "Slurry"), r("", "x"), r("", "y")]);
  eq(lay.map(function (l) { return l.no; }), [1, 1, 1, 2, 3, 4]);
  eq([lay[0].groupStart, lay[0].groupSize, lay[1].groupStart], [true, 3, false]);
  eq([lay[0].aspectSize, lay[1].aspectStart, lay[2].aspectStart], [2, false, true]);
});

test("xlsx: workbook has form + guide sheets; form follows the template; no overlapping merges", function () {
  var a = Model.create();
  a.header.project = "Demo"; a.header.refNo = "EAIR-001"; a.header.date = "2026-12-08";
  var r1 = Model.rowFromLibrary(L[0], "en"); r1.likelihood = "E"; r1.severity = 4;
  var r2 = Model.rowFromLibrary(L[0], "en"); r2.aspect = "Other"; r2.likelihood = "A"; r2.severity = 1;
  var r3 = Model.rowFromLibrary(L[L.length - 1], "en");
  a.rows = [r1, r2, r3];
  var bytes = X.buildXlsx(a, "en");
  ok(bytes[0] === 0x50 && bytes[1] === 0x4B, "PK header");
  var text = new TextDecoder().decode(bytes);
  ["[Content_Types].xml", "xl/workbook.xml", "xl/styles.xml", "xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml"]
    .forEach(function (n) { ok(text.indexOf(n) !== -1, "part " + n); });
  ok(text.indexOf("'EAIR Form'!$2:$15") !== -1, "print titles rows 2-15");
  var xml = X.buildSheetXml(a, "en");
  ["ENVIRONMENTAL ASPECTS AND IMPACTS REGISTER", "PROJECT", "DETAILS", "Risk Identification", "Risk Assessment",
   "Reference No. : EAIR-001", "Date : 08/12/2026", ">E4<", "Very High"].forEach(function (s) { ok(xml.indexOf(s) !== -1, "form has " + s); });
  ok(xml.indexOf('paperSize="8"') !== -1 && xml.indexOf('orientation="landscape"') !== -1, "A3 landscape");
  ok(xml.indexOf('<mergeCell ref="B16:B17"/>') !== -1 && xml.indexOf('<mergeCell ref="C16:C17"/>') !== -1, "same activity merged");
  ok(/<c r="B18" s="7"><v>2<\/v>/.test(xml), "next activity numbered 2");
  var guide = X.buildGuideXml("en");
  ok(/s="17" t="inlineStr"><is><t xml:space="preserve">E4 Very High</.test(guide), "guide matrix coloured");
  [xml, guide].forEach(function (doc) {
    var cells = {};
    (doc.match(/<mergeCell ref="[^"]+"/g) || []).forEach(function (m) {
      var p = /ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/.exec(m);
      function ci(s) { return s.split("").reduce(function (n, ch) { return n * 26 + ch.charCodeAt(0) - 64; }, 0); }
      for (var rr = +p[2]; rr <= +p[4]; rr++) for (var c = ci(p[1]); c <= ci(p[3]); c++) {
        ok(!cells[c + ":" + rr], "overlapping merge at " + m);
        cells[c + ":" + rr] = true;
      }
    });
  });
  ok(X.buildSheetXml(Model.create(), "ms").indexOf("BUTIRAN") !== -1, "empty register builds in BM");
  var lowComplaint = Model.emptyRow(); lowComplaint.likelihood = "A"; lowComplaint.severity = 1; lowComplaint.complaint = true;
  eq(X.rowCells(lowComplaint, 1, "en")[10], "Y\n(complaint)", "complaint-only row shows its reason");
  eq(X.rowCells(lowComplaint, 1, "ms")[10], "Y\n(aduan)");
  eq(X.fileName(a, "xlsx", new Date(2026, 11, 8)), "eair-eair-001-2026-12-08.xlsx");
});

// ---------------------------------------------------------------- repo hygiene
test("repo: no innerHTML / eval / external URLs in js; css/js links carry one ?v= version", function () {
  var files = ["js/app.js", "js/model.js", "js/i18n.js", "js/xlsx.js", "js/data/matrix.js", "js/data/library.js"];
  files.forEach(function (f) {
    var src = fs.readFileSync(path.join(root, f), "utf8");
    ok(!/\.innerHTML\s*=|insertAdjacentHTML|\beval\(|new Function\(/.test(src), f + " uses unsafe HTML/eval");
    ok(!/https?:\/\/(?!schemas\.openxmlformats\.org)/.test(src), f + " has an external URL");
  });
  var html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  var refs = html.match(/(?:src|href)="(?:js|css)\/[^"]+"/g) || [];
  ok(refs.length >= 7, "found " + refs.length + " css/js refs");
  var versions = {};
  refs.forEach(function (r) {
    var m = /\?v=([\w.-]+)"$/.exec(r);
    ok(m, "no ?v= on " + r);
    versions[m[1]] = true;
  });
  eq(Object.keys(versions).length, 1, "one version for all files");
});

var failed = results.filter(function (r) { return !r.ok; });
results.forEach(function (r) { console.log((r.ok ? "PASS " : "FAIL ") + r.name + (r.ok ? "" : "\n     " + r.error)); });
console.log("\n" + (results.length - failed.length) + " passed, " + failed.length + " failed");
process.exit(failed.length ? 1 : 0);
