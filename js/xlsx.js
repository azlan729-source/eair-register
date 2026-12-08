/*
 * Formatted Excel (.xlsx) export of the EAIR register, written without any library.
 * Layout follows the EAIR form: title, project block, "Risk identification / Risk assessment" column groups,
 * bordered table with a frozen header, coloured risk categories, sign-off block and the risk matrix.
 * A4 landscape, fit to one page wide, header rows repeated on every printed page.
 * Browser global: EairXlsx. Node: module.exports.
 */
var EairXlsx = (function () {
  "use strict";

  var nodeReq = (typeof require === "function") ? require : null;
  var I18n = (typeof EairI18n !== "undefined") ? EairI18n : nodeReq("./i18n.js");
  var Model = (typeof EairModel !== "undefined") ? EairModel : nodeReq("./model.js");
  var Matrix = (typeof EAIR_MATRIX !== "undefined") ? EAIR_MATRIX : nodeReq("./data/matrix.js");

  var MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  var SHEET = "EAIR";
  var MAX_CELL = 32767;
  var LINE_PT = 13;

  //            No Desc Cond Aspect Impact Oblig  L  S  LxS Cat  Sig Controls
  var WIDTHS = [5, 26, 12, 26, 30, 32, 8, 8, 8, 11, 10, 44];
  var NCOL = WIDTHS.length;
  var ROTATED = [6, 7];
  var CENTERED = [0, 2, 6, 7, 8, 10];

  var S = { title: 1, sub: 2, label: 3, value: 4, th: 5, thRot: 6, td: 7, tdC: 8,
    low: 9, medium: 10, high: 11, veryHigh: 12, sigY: 13, note: 14 };

  function fill(rgb) {
    return '<fill><patternFill patternType="solid"><fgColor rgb="FF' + rgb + '"/><bgColor indexed="64"/></patternFill></fill>';
  }
  function side(n) { return '<' + n + ' style="thin"><color rgb="FF808080"/></' + n + '>'; }
  function xf(font, fillId, border, align) {
    return '<xf numFmtId="0" fontId="' + font + '" fillId="' + fillId + '" borderId="' + border + '" xfId="0"' +
      ' applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' + align + '</xf>';
  }
  var CAT_FILL = {};
  Matrix.categories.forEach(function (c) { CAT_FILL[c.key] = c.fill; });

  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="5">' +
      '<font><sz val="10"/><name val="Arial"/></font>' +
      '<font><b/><sz val="14"/><color rgb="FF1E5631"/><name val="Arial"/></font>' +
      '<font><i/><sz val="9"/><color rgb="FF595959"/><name val="Arial"/></font>' +
      '<font><b/><sz val="10"/><name val="Arial"/></font>' +
      '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>' +
    '</fonts>' +
    '<fills count="8">' +
      '<fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
      fill("E8F0EA") + fill("1E5631") + fill(CAT_FILL.low) + fill(CAT_FILL.medium) + fill(CAT_FILL.high) + fill(CAT_FILL.veryHigh) +
    '</fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' +
      '<border>' + side("left") + side("right") + side("top") + side("bottom") + '<diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="15">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      xf(1, 0, 0, '<alignment horizontal="center" vertical="center"/>') +
      xf(2, 0, 0, '<alignment horizontal="center" vertical="center" wrapText="1"/>') +
      xf(3, 2, 1, '<alignment vertical="center" wrapText="1"/>') +
      xf(0, 0, 1, '<alignment vertical="center" wrapText="1"/>') +
      xf(4, 3, 1, '<alignment horizontal="center" vertical="center" wrapText="1"/>') +
      xf(4, 3, 1, '<alignment horizontal="center" vertical="center" textRotation="90" wrapText="1"/>') +
      xf(0, 0, 1, '<alignment vertical="top" wrapText="1"/>') +
      xf(0, 0, 1, '<alignment horizontal="center" vertical="top" wrapText="1"/>') +
      xf(3, 4, 1, '<alignment horizontal="center" vertical="center" wrapText="1"/>') +
      xf(3, 5, 1, '<alignment horizontal="center" vertical="center" wrapText="1"/>') +
      xf(3, 6, 1, '<alignment horizontal="center" vertical="center" wrapText="1"/>') +
      xf(3, 7, 1, '<alignment horizontal="center" vertical="center" wrapText="1"/>') +
      xf(3, 0, 1, '<alignment horizontal="center" vertical="top" wrapText="1"/>') +
      xf(2, 0, 1, '<alignment vertical="center" wrapText="1"/>') +
    '</cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  // ------------------------------------------------------------------ helpers
  function esc(value) {
    var s = (value === null || value === undefined) ? "" : String(value);
    s = s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "");
    if (s.length > MAX_CELL) s = s.slice(0, MAX_CELL);
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function colName(i) {
    var s = "", n = i + 1;
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  function ref(c, r) { return colName(c) + r; }
  function lineCount(text, width) {
    var perLine = Math.max(1, Math.floor(width * 1.1));
    return String(text || "").split("\n").reduce(function (sum, part) {
      return sum + Math.max(1, Math.ceil(part.length / perLine));
    }, 0);
  }
  function span(c1, c2) { var w = 0; for (var c = c1; c <= c2; c++) w += WIDTHS[c]; return w; }
  function fmtDate(iso) {
    var v = Model.cleanDate(iso);
    if (!v) return "";
    var p = v.split("-");
    return p[2] + "/" + p[1] + "/" + p[0];
  }

  function strCell(c, r, style, text) {
    var s = esc(text);
    if (s === "") return '<c r="' + ref(c, r) + '" s="' + style + '"/>';
    return '<c r="' + ref(c, r) + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + s + '</t></is></c>';
  }
  function numCell(c, r, style, n) { return '<c r="' + ref(c, r) + '" s="' + style + '"><v>' + n + '</v></c>'; }

  function Sheet() { this.rows = []; this.merges = []; }
  Sheet.prototype.row = function (r, ht) { var row = { r: r, ht: ht, cells: [] }; this.rows.push(row); return row; };
  Sheet.prototype.merged = function (row, c1, c2, style, text) {
    row.cells.push(strCell(c1, row.r, style, text));
    for (var c = c1 + 1; c <= c2; c++) row.cells.push('<c r="' + ref(c, row.r) + '" s="' + style + '"/>');
    if (c2 > c1) this.merges.push(ref(c1, row.r) + ":" + ref(c2, row.r));
  };

  // "Y\n(risk category, complaint)": the reason is shown because the form has no complaint column.
  function sigText(sig, lang) {
    if (sig.value !== "Y") return sig.value || "";
    return "Y\n(" + sig.reasons.map(function (r) { return I18n.t("sig.reason." + r, null, lang); }).join(", ") + ")";
  }

  // Text of one register row, as cells 0..11.
  function rowCells(row, idx, lang) {
    function t(k) { return I18n.t(k, null, lang); }
    var risk = Model.risk(row.likelihood, row.severity);
    var sig = Model.significance(row);
    var impact = row.impact ? t("impact." + row.impactType) + ": " + row.impact : "";
    return [String(idx + 1), row.description, row.condition, row.aspect, impact, row.obligation,
      row.likelihood || "", row.severity ? String(row.severity) : "", risk.code || "",
      risk.category ? t("cat." + risk.category) : "", sigText(sig, lang), row.controls];
  }

  function columnHeaders(lang) {
    function t(k) { return I18n.t(k, null, lang); }
    return [t("col.no"), t("col.description"), t("col.condition"), t("col.aspect"), t("col.impactBoth"),
      t("col.obligation"), t("col.likelihood"), t("col.severity"), t("col.risk"), t("col.category"),
      t("col.significant"), t("col.controls")];
  }

  var HEAD_ROW = 9; // column headings; row 8 holds the two column groups

  function buildSheetXml(assessment, lang) {
    function t(k, vars) { return I18n.t(k, vars, lang); }
    var a = assessment || {};
    var h = a.header || {};
    var sh = new Sheet();
    var last = NCOL - 1;

    sh.merged(sh.row(1, 24), 0, last, S.title, t("xlsx.formTitle"));
    sh.merged(sh.row(2, 15), 0, last, S.sub, t("app.title"));

    // Project block: left A:B label, C:E value; right F label, G:L value.
    var block = [
      [t("header.project"), h.project, t("header.refNo"), h.refNo],
      [t("header.activity"), h.activity, t("header.revisionNo"), h.revisionNo],
      ["", "", t("header.date"), fmtDate(h.date)]
    ];
    block.forEach(function (b, i) {
      var r = 4 + i;
      var n = Math.max(lineCount(b[1], span(2, 4)), lineCount(b[3], span(6, 11)));
      var row = sh.row(r, Math.max(18, n * LINE_PT + 5));
      if (b[0] || b[1]) { sh.merged(row, 0, 1, S.label, b[0]); sh.merged(row, 2, 4, S.value, b[1]); }
      row.cells.push(strCell(5, r, S.label, b[2]));
      sh.merged(row, 6, 11, S.value, b[3]);
    });

    // Column groups + headings
    var gr = sh.row(HEAD_ROW - 1, 18);
    sh.merged(gr, 0, 5, S.th, t("group.identification"));
    sh.merged(gr, 6, 11, S.th, t("group.assessment"));
    var heads = columnHeaders(lang);
    var headPt = 30;
    heads.forEach(function (text, c) {
      if (ROTATED.indexOf(c) !== -1) headPt = Math.max(headPt, text.length * 7 + 16);
      else headPt = Math.max(headPt, lineCount(text, WIDTHS[c] * 0.9) * LINE_PT + 8);
    });
    var hr = sh.row(HEAD_ROW, Math.min(headPt, 140));
    heads.forEach(function (text, c) { hr.cells.push(strCell(c, HEAD_ROW, ROTATED.indexOf(c) !== -1 ? S.thRot : S.th, text)); });

    // Body
    var r = HEAD_ROW;
    (a.rows || []).forEach(function (row, idx) {
      r++;
      var cells = rowCells(row, idx, lang);
      var risk = Model.risk(row.likelihood, row.severity);
      var n = 1;
      cells.forEach(function (v, c) { n = Math.max(n, lineCount(v, WIDTHS[c])); });
      var out = sh.row(r, n * LINE_PT + 5);
      cells.forEach(function (v, c) {
        if (c === 9) { out.cells.push(strCell(c, r, risk.category ? S[risk.category] : S.tdC, v)); return; }
        if (c === 10) { out.cells.push(strCell(c, r, v.charAt(0) === "Y" ? S.sigY : S.tdC, v)); return; }
        var style = CENTERED.indexOf(c) !== -1 ? S.tdC : S.td;
        if ((c === 0 || c === 7) && /^\d+$/.test(v)) out.cells.push(numCell(c, r, style, v));
        else out.cells.push(strCell(c, r, style, v));
      });
    });

    // Sign-off: Prepared (A:D) / Reviewed (E:F) / Approved (G:L)
    var so = r + 2;
    var cols = [[0, 3, "prepared"], [4, 5, "reviewed"], [6, 11, "approved"]];
    var lines = [
      function (k) { return t("signoff." + k); },
      function (k) { return t("signoff.name") + ": " + (h[k + "Name"] || ""); },
      function (k) { return t("signoff.designation") + ": " + (h[k + "Designation"] || ""); },
      function (k) { return t("signoff." + k + "Note"); }
    ];
    lines.forEach(function (fn, i) {
      var row = sh.row(so + i, i === 0 ? 18 : (i === 3 ? 15 : 20));
      cols.forEach(function (c) { sh.merged(row, c[0], c[1], i === 0 ? S.label : (i === 3 ? S.note : S.value), fn(c[2])); });
    });

    // Risk matrix legend: A:E likelihood text, F row letter, G:K grid, L severity text
    var lg = so + lines.length + 1;
    var head = sh.row(lg, 18);
    sh.merged(head, 0, 4, S.label, t("matrix.likelihood"));
    head.cells.push(strCell(5, lg, S.th, "L \\ S"));
    for (var s = 1; s <= 5; s++) head.cells.push(numCell(5 + s, lg, S.th, s));
    head.cells.push(strCell(11, lg, S.label, t("matrix.severity")));
    Matrix.likelihood.forEach(function (L, i) {
      var sev = Matrix.severity[i];
      var lText = L.value + " – " + (L.label[lang] || L.label.en) + ": " + (L.description[lang] || L.description.en);
      var sText = sev.value + " – " + (sev.label[lang] || sev.label.en) + ": " + (sev.description[lang] || sev.description.en);
      var n = Math.max(2, lineCount(lText, span(0, 4)), lineCount(sText, WIDTHS[11]));
      var row = sh.row(lg + 1 + i, n * LINE_PT + 5);
      sh.merged(row, 0, 4, S.value, lText);
      row.cells.push(strCell(5, row.r, S.th, L.value));
      Matrix.grid[L.value].forEach(function (cat, k) {
        row.cells.push(strCell(6 + k, row.r, S[cat], L.value + (k + 1) + "\n" + t("cat." + cat)));
      });
      row.cells.push(strCell(11, row.r, S.value, sText));
    });
    var sigRow = lg + 6;
    var srow = sh.row(sigRow, Math.max(18, lineCount(t("xlsx.significance"), span(0, 11)) * LINE_PT + 5));
    sh.merged(srow, 0, 11, S.label, t("xlsx.significance"));
    var lastRow = sigRow;

    sh.rows.sort(function (x, y) { return x.r - y.r; });
    var rowsXml = sh.rows.map(function (row) {
      return '<row r="' + row.r + '" ht="' + row.ht + '" customHeight="1">' + row.cells.join("") + '</row>';
    }).join("");
    var colsXml = WIDTHS.map(function (w, c) {
      return '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + w + '" customWidth="1"/>';
    }).join("");
    var footerLeft = esc(String(h.refNo || h.project || "").replace(/&/g, "&&"));
    var footerRight = esc(t("xlsx.page", { p: "&P", n: "&N" }));

    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"' +
      ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<dimension ref="A1:' + ref(last, lastRow) + '"/>' +
      '<sheetViews><sheetView workbookViewId="0" zoomScale="90" zoomScaleNormal="90">' +
      '<pane ySplit="' + HEAD_ROW + '" topLeftCell="A' + (HEAD_ROW + 1) + '" activePane="bottomLeft" state="frozen"/>' +
      '<selection pane="bottomLeft" activeCell="A' + (HEAD_ROW + 1) + '" sqref="A' + (HEAD_ROW + 1) + '"/>' +
      '</sheetView></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="13"/>' +
      '<cols>' + colsXml + '</cols>' +
      '<sheetData>' + rowsXml + '</sheetData>' +
      '<mergeCells count="' + sh.merges.length + '">' + sh.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join("") + '</mergeCells>' +
      '<printOptions horizontalCentered="1"/>' +
      '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.3" footer="0.3"/>' +
      '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>' +
      '<headerFooter><oddFooter>&amp;L' + footerLeft + '&amp;R' + footerRight + '</oddFooter></headerFooter>' +
      '</worksheet>';
  }

  function parts(assessment, lang) {
    var R = "http://schemas.openxmlformats.org/package/2006/relationships";
    var OD = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    return [
      ["[Content_Types].xml", X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ["_rels/.rels", X + '<Relationships xmlns="' + R + '"><Relationship Id="rId1" Type="' + OD + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ["xl/workbook.xml", X + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + OD + '">' +
        '<sheets><sheet name="' + SHEET + '" sheetId="1" r:id="rId1"/></sheets>' +
        '<definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">' + SHEET + '!$' + (HEAD_ROW - 1) + ':$' + HEAD_ROW + '</definedName></definedNames></workbook>'],
      ["xl/_rels/workbook.xml.rels", X + '<Relationships xmlns="' + R + '">' +
        '<Relationship Id="rId1" Type="' + OD + '/worksheet" Target="worksheets/sheet1.xml"/>' +
        '<Relationship Id="rId2" Type="' + OD + '/styles" Target="styles.xml"/></Relationships>'],
      ["xl/styles.xml", STYLES],
      ["xl/worksheets/sheet1.xml", buildSheetXml(assessment, lang)]
    ];
  }

  // ------------------------------------------------------------------ ZIP (stored, no compression)
  var CRC_TABLE = (function () {
    var tbl = [];
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[n] = c >>> 0;
    }
    return tbl;
  }());
  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(s) { return new TextEncoder().encode(s); }
  function zip(files) {
    var chunks = [], central = [], offset = 0;
    function u16(v) { return [v & 0xFF, (v >>> 8) & 0xFF]; }
    function u32(v) { return [v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF]; }
    files.forEach(function (f) {
      var name = utf8(f[0]), data = utf8(f[1]), crc = crc32(data);
      var common = [].concat(u16(20), u16(0), u16(0), u16(0), u16(0x0021), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      var local = [].concat(u32(0x04034b50), common);
      chunks.push(Uint8Array.from(local), name, data);
      central.push(Uint8Array.from([].concat(u32(0x02014b50), u16(20), common, u16(0), u16(0), u16(0), u32(0), u32(offset))), name);
      offset += local.length + name.length + data.length;
    });
    var cdSize = central.reduce(function (s, c) { return s + c.length; }, 0);
    var end = Uint8Array.from([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(offset), u16(0)));
    var all = chunks.concat(central, [end]);
    var out = new Uint8Array(all.reduce(function (s, c) { return s + c.length; }, 0));
    var p = 0;
    all.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }

  function buildXlsx(assessment, lang) { return zip(parts(assessment, lang)); }

  function fileName(assessment, ext, date) {
    var h = (assessment && assessment.header) || {};
    function slug(x) {
      var s = String(x || "");
      if (s.normalize) s = s.normalize("NFKD");
      s = s.replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      return s.length > 60 ? s.slice(0, 60).replace(/-+$/, "") : s;
    }
    var d = date || new Date();
    function two(n) { return (n < 10 ? "0" : "") + n; }
    var stamp = d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
    return "eair-" + (slug(h.refNo) || slug(h.activity) || slug(h.project) || "register") + "-" + stamp + "." + ext;
  }

  return { MIME: MIME, buildXlsx: buildXlsx, buildSheetXml: buildSheetXml, rowCells: rowCells,
    columnHeaders: columnHeaders, crc32: crc32, esc: esc, fileName: fileName };
}());

if (typeof module !== "undefined" && module.exports) { module.exports = EairXlsx; }
