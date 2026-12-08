/*
 * EAIR model: risk code + category lookup, significance rule, assessment creation/normalisation,
 * and localStorage persistence (keys prefixed "eair." so they never clash with other apps on this origin).
 * Pure functions (everything except Store's use of localStorage) are tested in Node.
 * Browser global: EairModel. Node: module.exports.
 */
var EairModel = (function () {
  "use strict";

  var Matrix = (typeof EAIR_MATRIX !== "undefined") ? EAIR_MATRIX : require("./data/matrix.js");

  var SCHEMA = 1;
  var LIKELIHOODS = ["A", "B", "C", "D", "E"];
  var CONDITIONS = ["N", "AB", "E"];
  var IMPACT_TYPES = ["adverse", "beneficial"];
  var CATEGORY_ORDER = ["low", "medium", "high", "veryHigh"];
  var LIMITS = { text: 5000, rows: 500, importBytes: 5 * 1024 * 1024 };
  var KEYS = { assessments: "eair.assessments.v1", currentId: "eair.currentId", lang: "eair.lang" };

  var HEADER_KEYS = ["project", "activity", "refNo", "revisionNo", "date",
    "preparedName", "preparedDesignation", "reviewedName", "reviewedDesignation", "approvedName", "approvedDesignation"];
  var ROW_TEXT = ["description", "aspect", "impact", "obligation", "controls"];

  // ------------------------------------------------------------------ risk + significance
  function isLikelihood(v) { return LIKELIHOODS.indexOf(v) !== -1; }
  function isSeverity(v) { return typeof v === "number" && v % 1 === 0 && v >= 1 && v <= 5; }

  // { code: "C3", category: "medium" } or nulls when either rating is missing.
  function risk(l, s) {
    if (!isLikelihood(l) || !isSeverity(s)) return { code: null, category: null };
    return { code: l + s, category: Matrix.grid[l][s - 1] };
  }

  // Template rule: Y when ANY of (1) category Medium or above, (2) compliance obligation applies,
  // (3) valid complaint. Returns { value: "Y" | "N" | null, reasons: ["risk","legal","complaint"] }.
  // null = not decided yet (no rating and no obligation/complaint).
  function significance(row) {
    var r = risk(row.likelihood, row.severity);
    var reasons = [];
    if (r.category && CATEGORY_ORDER.indexOf(r.category) >= 1) reasons.push("risk");
    if (row.legal) reasons.push("legal");
    if (row.complaint) reasons.push("complaint");
    if (reasons.length) return { value: "Y", reasons: reasons };
    return { value: r.category ? "N" : null, reasons: [] };
  }

  // Keep the "obligation applies" box in step with the obligation text: tick it when text is first
  // entered, untick it when the text is cleared, otherwise keep the user's choice.
  function syncLegal(prevText, nextText, legal) {
    var had = String(prevText || "").trim() !== "", has = String(nextText || "").trim() !== "";
    if (!had && has) return true;
    if (had && !has) return false;
    return !!legal;
  }

  // ------------------------------------------------------------------ creation
  function uid() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function emptyRow() {
    return { id: uid(), description: "", condition: "N", aspect: "", impactType: "adverse", impact: "",
      obligation: "", likelihood: null, severity: null, legal: false, complaint: false, controls: "" };
  }

  function emptyHeader() {
    var h = {};
    HEADER_KEYS.forEach(function (k) { h[k] = ""; });
    return h;
  }

  function create() {
    var now = new Date().toISOString();
    return { schemaVersion: SCHEMA, app: "eair", id: uid(), createdAt: now, updatedAt: now,
      header: emptyHeader(), rows: [] };
  }

  // Row from a library entry, in one language. L and S are left for the user to assess.
  function rowFromLibrary(entry, lang) {
    function pick(o) { return (o && (o[lang] || o.en)) || ""; }
    var row = emptyRow();
    row.description = pick(entry.description);
    row.condition = entry.condition || "N";
    row.aspect = pick(entry.aspect);
    row.impactType = entry.impactType || "adverse";
    row.impact = pick(entry.impact);
    row.obligation = pick(entry.obligation);
    row.legal = row.obligation !== "";
    row.controls = pick(entry.controls);
    return row;
  }

  // ------------------------------------------------------------------ normalisation (import + load)
  function cleanText(v) {
    if (v === null || v === undefined) return "";
    var s = String(v).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
    return s.length > LIMITS.text ? s.slice(0, LIMITS.text) : s;
  }
  function cleanDate(v) {
    var s = String(v || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return "";
    var p = s.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return (d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2]) ? s : "";
  }

  function normalizeRow(r) {
    var src = (r && typeof r === "object") ? r : {};
    var row = emptyRow();
    if (typeof src.id === "string" && src.id && src.id.length <= 100) row.id = src.id;
    ROW_TEXT.forEach(function (k) { row[k] = cleanText(src[k]); });
    row.condition = CONDITIONS.indexOf(src.condition) !== -1 ? src.condition : "N";
    row.impactType = IMPACT_TYPES.indexOf(src.impactType) !== -1 ? src.impactType : "adverse";
    var l = typeof src.likelihood === "string" ? src.likelihood.toUpperCase() : null;
    row.likelihood = isLikelihood(l) ? l : null;
    var s = typeof src.severity === "string" && /^\d$/.test(src.severity) ? Number(src.severity) : src.severity;
    row.severity = isSeverity(s) ? s : null;
    row.legal = src.legal === true;
    row.complaint = src.complaint === true;
    return row;
  }

  // { ok, assessment } or { ok: false, error: "invalid" | "version" | "tooManyRows" }
  function normalize(a) {
    if (!a || typeof a !== "object" || Array.isArray(a)) return { ok: false, error: "invalid" };
    if (a.app !== undefined && a.app !== "eair") return { ok: false, error: "invalid" };
    if (a.schemaVersion !== undefined && a.schemaVersion !== SCHEMA) return { ok: false, error: "version" };
    if (!Array.isArray(a.rows) || !a.header || typeof a.header !== "object") return { ok: false, error: "invalid" };
    if (a.rows.length > LIMITS.rows) return { ok: false, error: "tooManyRows" };
    var out = create();
    if (typeof a.id === "string" && a.id && a.id.length <= 100) out.id = a.id;
    ["createdAt", "updatedAt"].forEach(function (k) { if (typeof a[k] === "string" && a[k].length < 40) out[k] = a[k]; });
    HEADER_KEYS.forEach(function (k) { out.header[k] = k === "date" ? cleanDate(a.header[k]) : cleanText(a.header[k]); });
    var seen = {};
    out.rows = a.rows.map(function (r) {
      var row = normalizeRow(r);
      if (seen[row.id]) row.id = uid();
      seen[row.id] = true;
      return row;
    });
    return { ok: true, assessment: out };
  }

  function parseImport(text) {
    if (typeof text !== "string" || text.length > LIMITS.importBytes) return { ok: false, error: "tooLarge" };
    var data;
    try { data = JSON.parse(text.replace(/^﻿/, "")); } catch (e) { return { ok: false, error: "invalid" }; }
    if (!data || data.app !== "eair") return { ok: false, error: "invalid" };
    return normalize(data);
  }

  // ------------------------------------------------------------------ persistence
  function Store(storage) { this.s = storage; }
  Store.prototype.readAll = function () {
    try {
      var raw = this.s.getItem(KEYS.assessments);
      var map = raw ? JSON.parse(raw) : {};
      return (map && typeof map === "object" && !Array.isArray(map)) ? map : {};
    } catch (e) { return {}; }
  };
  Store.prototype.list = function () {
    var map = this.readAll();
    return Object.keys(map).map(function (id) { return map[id]; })
      .filter(function (a) { return a && a.header; })
      .sort(function (x, y) { return String(y.updatedAt).localeCompare(String(x.updatedAt)); });
  };
  Store.prototype.get = function (id) {
    var a = this.readAll()[id];
    var res = a ? normalize(a) : null;
    return res && res.ok ? res.assessment : null;
  };
  Store.prototype.save = function (a) {
    try {
      var map = this.readAll();
      a.updatedAt = new Date().toISOString();
      map[a.id] = a;
      this.s.setItem(KEYS.assessments, JSON.stringify(map));
      this.s.setItem(KEYS.currentId, a.id);
      return true;
    } catch (e) { return false; }
  };
  Store.prototype.remove = function (id) {
    try {
      var map = this.readAll();
      delete map[id];
      this.s.setItem(KEYS.assessments, JSON.stringify(map));
      return true;
    } catch (e) { return false; }
  };
  Store.prototype.currentId = function () {
    try { return this.s.getItem(KEYS.currentId); } catch (e) { return null; }
  };

  return { SCHEMA: SCHEMA, LIKELIHOODS: LIKELIHOODS, CONDITIONS: CONDITIONS, IMPACT_TYPES: IMPACT_TYPES,
    CATEGORY_ORDER: CATEGORY_ORDER, LIMITS: LIMITS, KEYS: KEYS, HEADER_KEYS: HEADER_KEYS,
    risk: risk, significance: significance, syncLegal: syncLegal, create: create, emptyRow: emptyRow, rowFromLibrary: rowFromLibrary,
    normalize: normalize, parseImport: parseImport, cleanDate: cleanDate, Store: Store };
}());

if (typeof module !== "undefined" && module.exports) { module.exports = EairModel; }
