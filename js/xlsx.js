/*
 * Excel (.xlsx) export of the EAIR register, written without any library.
 * Sheet 1 "EAIR Form" copies the layout of the EAIR Register Template (REV 00): Arial, black and white,
 * logo box + title, PROJECT / DETAILS block, "Risk Identification / Risk Assessment" bands, one row per
 * aspect with No. + Description merged down for consecutive entries of the same activity, sign-off block.
 * A3 landscape, fit to one page wide, rows 2-15 repeated on every printed page.
 * Sheet 2 "Evaluation Guide": likelihood, severity, coloured risk matrix and significance rules.
 * Browser global: EairXlsx. Node: module.exports.
 */
var EairXlsx = (function () {
  "use strict";

  var nodeReq = (typeof require === "function") ? require : null;
  var I18n = (typeof EairI18n !== "undefined") ? EairI18n : nodeReq("./i18n.js");
  var Model = (typeof EairModel !== "undefined") ? EairModel : nodeReq("./model.js");
  var Matrix = (typeof EAIR_MATRIX !== "undefined") ? EAIR_MATRIX : nodeReq("./data/matrix.js");

  var MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  var MAX_CELL = 32767;

  // Form sheet columns A..N as in the template; register columns are B..M.
  var FORM_WIDTHS = [4.6, 8.4, 46.7, 20.4, 38.6, 33, 34.3, 16.6, 14.7, 14.6, 14.4, 17.4, 48.6, 8.7];
  var GUIDE_WIDTHS = [26, 18, 18, 18, 18, 18];
  var LEFT_COLS = [1, 11];   // Description and Control Measures (register index); the rest are centred
  var HEAD_ROW = 15, FIRST_ROW = 16;

  var S = { tag: 1, title: 2, band: 3, infoB: 4, info: 5, th: 6, tdC: 7, tdL: 8, sign: 9, note: 10, box: 11,
    gText: 12, gLabel: 13, low: 14, medium: 15, high: 16, veryHigh: 17, gTitle: 18, gTh: 19 };

  function fill(rgb) { return '<fill><patternFill patternType="solid"><fgColor rgb="FF' + rgb + '"/><bgColor indexed="64"/></patternFill></fill>'; }
  function side(n) { return '<' + n + ' style="thin"><color rgb="FF000000"/></' + n + '>'; }
  function font(sz, b) { return '<font>' + (b ? '<b/>' : '') + '<sz val="' + sz + '"/><name val="Arial"/></font>'; }
  function xf(f, fl, bd, align) {
    return '<xf numFmtId="0" fontId="' + f + '" fillId="' + fl + '" borderId="' + bd + '" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' +
      '<alignment ' + align + ' wrapText="1"/></xf>';
  }
  var CAT_FILL = {};
  Matrix.categories.forEach(function (c) { CAT_FILL[c.key] = c.fill; });
  var CC = 'horizontal="center" vertical="center"', LC = 'horizontal="left" vertical="center"', LT = 'horizontal="left" vertical="top"';

  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="9">' + font(10) + font(26, true) + font(16, true) + font(14, true) + font(14) + font(12, true) + font(12) + font(9) + font(10, true) + '</fonts>' +
    '<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
      fill("E7E6E6") + fill(CAT_FILL.low) + fill(CAT_FILL.medium) + fill(CAT_FILL.high) + fill(CAT_FILL.veryHigh) + '</fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' +
      '<border>' + side("left") + side("right") + side("top") + side("bottom") + '<diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="20"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      xf(2, 0, 0, 'horizontal="right" vertical="center"') +   // 1 tag "EAIR"
      xf(1, 0, 1, CC) +                                       // 2 title
      xf(3, 2, 1, CC) +                                       // 3 grey band
      xf(3, 0, 1, LC) +                                       // 4 info, bold
      xf(4, 0, 1, LC) +                                       // 5 info
      xf(5, 0, 1, CC) +                                       // 6 column heading
      xf(6, 0, 1, CC) +                                       // 7 cell, centred
      xf(6, 0, 1, LC) +                                       // 8 cell, left
      xf(3, 0, 1, LC) +                                       // 9 sign-off
      xf(7, 0, 0, LT) +                                       // 10 note
      xf(0, 0, 1, CC) +                                       // 11 logo box
      xf(0, 0, 1, LC) +                                       // 12 guide text
      xf(8, 2, 1, LC) +                                       // 13 guide label
      xf(8, 3, 1, CC) + xf(8, 4, 1, CC) + xf(8, 5, 1, CC) + xf(8, 6, 1, CC) + // 14-17 matrix cells
      xf(3, 0, 0, LC) +                                       // 18 guide title
      xf(8, 2, 1, CC) +                                       // 19 guide heading
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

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
  // Wrapped line estimate; scale < 1 for fonts larger than the 10 pt default.
  function lineCount(text, width, scale) {
    var perLine = Math.max(1, Math.floor(width * (scale || 1.1)));
    return String(text || "").split("\n").reduce(function (sum, part) { return sum + Math.max(1, Math.ceil(part.length / perLine)); }, 0);
  }
  function fmtDate(iso) {
    var v = Model.cleanDate(iso);
    return v ? v.split("-").reverse().join("/") : "";
  }

  function Sheet(widths) { this.widths = widths; this.rows = {}; this.merges = []; }
  Sheet.prototype.row = function (r, ht) {
    if (!this.rows[r]) this.rows[r] = { r: r, ht: ht || 15, cells: {} };
    if (ht) this.rows[r].ht = Math.max(this.rows[r].ht, ht);
    return this.rows[r];
  };
  Sheet.prototype.set = function (c, r, style, value, numeric) {
    var s = esc(value), a = ref(c, r), xml;
    if (numeric && /^\d+$/.test(String(value))) xml = '<c r="' + a + '" s="' + style + '"><v>' + value + '</v></c>';
    else if (s === "") xml = '<c r="' + a + '" s="' + style + '"/>';
    else xml = '<c r="' + a + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + s + '</t></is></c>';
    this.row(r).cells[c] = xml;
  };
  // Value in the top-left cell of c1:c2 x r1:r2; every cell styled so borders show; merged if more than one cell.
  Sheet.prototype.block = function (c1, r1, c2, r2, style, value) {
    for (var r = r1; r <= r2; r++) for (var c = c1; c <= c2; c++) this.set(c, r, style, (r === r1 && c === c1) ? value : "");
    if (c2 > c1 || r2 > r1) this.merges.push(ref(c1, r1) + ":" + ref(c2, r2));
  };
  Sheet.prototype.width = function (c1, c2) { var w = 0; for (var c = c1; c <= c2; c++) w += this.widths[c]; return w; };
  Sheet.prototype.xml = function (opts) {
    var self = this;
    var rs = Object.keys(this.rows).map(Number).sort(function (a, b) { return a - b; });
    var last = rs[rs.length - 1] || 1;
    var rowsXml = rs.map(function (r) {
      var row = self.rows[r];
      var cs = Object.keys(row.cells).map(Number).sort(function (a, b) { return a - b; }).map(function (c) { return row.cells[c]; }).join("");
      return '<row r="' + r + '" ht="' + row.ht + '" customHeight="1">' + cs + '</row>';
    }).join("");
    var cols = this.widths.map(function (w, c) { return '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + w + '" customWidth="1"/>'; }).join("");
    var pane = opts.freezeRow
      ? '<pane ySplit="' + opts.freezeRow + '" topLeftCell="A' + (opts.freezeRow + 1) + '" activePane="bottomLeft" state="frozen"/>'
      : "";
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<dimension ref="A1:' + ref(this.widths.length - 1, last) + '"/>' +
      '<sheetViews><sheetView workbookViewId="0"' + (opts.tabSelected ? ' tabSelected="1"' : '') + ' zoomScale="' + (opts.zoom || 100) + '" zoomScaleNormal="' + (opts.zoom || 100) + '" showGridLines="0">' + pane + '</sheetView></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="15"/><cols>' + cols + '</cols><sheetData>' + rowsXml + '</sheetData>' +
      (this.merges.length ? '<mergeCells count="' + this.merges.length + '">' + this.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join("") + '</mergeCells>' : '') +
      '<printOptions horizontalCentered="1"/>' +
      '<pageMargins left="0.43" right="0.43" top="0.5" bottom="0.6" header="0.3" footer="0.3"/>' +
      '<pageSetup paperSize="' + opts.paper + '" orientation="' + opts.orientation + '" fitToWidth="1" fitToHeight="0"/>' +
      (opts.footer ? '<headerFooter><oddFooter>' + opts.footer + '</oddFooter></headerFooter>' : '') +
      '</worksheet>';
  };

  // ------------------------------------------------------------------ register content (shared with print view)
  function sigText(sig, lang) {
    if (sig.value !== "Y") return sig.value || "";
    return "Y\n(" + sig.reasons.map(function (r) { return I18n.t("sig.reason." + r, null, lang); }).join(", ") + ")";
  }

  // Groups consecutive entries with the same description (one activity, several aspects), as in the template.
  // Returns per row: { no, groupStart, groupSize, aspectStart, aspectSize }.
  function layout(rows) {
    var out = [], no = 0;
    function key(v) { return String(v || "").trim().toLowerCase(); }
    rows.forEach(function (row, i) {
      var prev = rows[i - 1];
      var sameGroup = i > 0 && key(row.description) !== "" && key(row.description) === key(prev.description);
      if (!sameGroup) no++;
      var info = { no: no, groupStart: !sameGroup, groupSize: 1, aspectStart: true, aspectSize: 1 };
      if (sameGroup) {
        var g = i - 1; while (!out[g].groupStart) g--;
        out[g].groupSize++;
        if (key(row.aspect) !== "" && key(row.aspect) === key(prev.aspect)) {
          info.aspectStart = false;
          var a = i - 1; while (!out[a].aspectStart) a--;
          out[a].aspectSize++;
        }
      }
      out.push(info);
    });
    return out;
  }

  function rowCells(row, no, lang) {
    function t(k) { return I18n.t(k, null, lang); }
    var risk = Model.risk(row.likelihood, row.severity);
    var impact = row.impact + (row.impact && row.impactType === "beneficial" ? "\n(" + t("impact.beneficial") + ")" : "");
    return [String(no), row.description, row.condition, row.aspect, impact, row.obligation,
      row.likelihood || "", row.severity ? String(row.severity) : "", risk.code || "",
      risk.category ? t("cat." + risk.category) : "", sigText(Model.significance(row), lang), row.controls];
  }

  function columnHeaders(lang) {
    return ["no", "description", "condition", "aspect", "impact", "obligation", "likelihood", "severity", "risk", "category", "significant", "controls"]
      .map(function (k) { return I18n.t("xh." + k, null, lang); });
  }

  // ------------------------------------------------------------------ sheet 1: EAIR Form
  var FONT12 = 0.85, LINE12 = 15.5;

  function buildSheetXml(assessment, lang) {
    function t(k, vars) { return I18n.t(k, vars, lang); }
    var a = assessment || {}, h = a.header || {}, rows = a.rows || [];
    var sh = new Sheet(FORM_WIDTHS);

    sh.row(1, 21); sh.set(12, 1, S.tag, "EAIR");
    for (var r = 2; r <= 7; r++) sh.row(r, 16);
    sh.block(1, 2, 2, 7, S.box, "");                      // logo box B2:C7
    sh.block(3, 2, 12, 7, S.title, t("xlsx.formTitle"));  // D2:M7

    sh.row(9, 31.5);
    sh.block(1, 9, 4, 9, S.band, t("xlsx.project"));
    sh.block(5, 9, 12, 9, S.band, t("xlsx.details"));
    function info(label, value) { return label + " : " + (value || ""); }
    var projectText = info(t("header.project"), h.project), activityText = info(t("header.activity"), h.activity);
    sh.row(10, Math.max(28.5, lineCount(projectText, sh.width(1, 4), 0.75) * 18 + 8));
    sh.row(11, 24.75);
    sh.row(12, Math.max(28.5, lineCount(activityText, sh.width(1, 4), 0.75) * 18 + 8 - 24.75));
    sh.block(1, 10, 4, 10, S.info, projectText);
    sh.block(1, 11, 4, 12, S.infoB, activityText);
    sh.block(5, 10, 12, 10, S.infoB, info(t("header.refNo"), h.refNo));
    sh.block(5, 11, 12, 11, S.infoB, info(t("header.revisionNo"), h.revisionNo));
    sh.block(5, 12, 12, 12, S.infoB, info(t("header.date"), fmtDate(h.date)));

    sh.row(14, 31.5);
    sh.block(1, 14, 6, 14, S.band, t("group.identification"));
    sh.block(7, 14, 12, 14, S.band, t("group.assessment"));
    var heads = columnHeaders(lang), headLines = 2;
    heads.forEach(function (x, k) { headLines = Math.max(headLines, lineCount(x, FORM_WIDTHS[k + 1], FONT12 * 0.9)); });
    sh.row(HEAD_ROW, Math.max(49.5, headLines * LINE12 + 10));
    heads.forEach(function (x, k) { sh.set(k + 1, HEAD_ROW, S.th, x); });

    // Register rows
    var lay = layout(rows);
    var heights = rows.map(function (row, i) {
      var cells = rowCells(row, lay[i].no, lang), n = 2;
      cells.forEach(function (v, k) {
        if (k === 0 || k === 1 || k === 3) return; // merged columns are checked per block below
        n = Math.max(n, lineCount(v, FORM_WIDTHS[k + 1], FONT12));
      });
      return n * LINE12 + 8;
    });
    function stretch(start, size, text, width) {          // make a merged block tall enough for its text
      var need = lineCount(text, width, FONT12) * LINE12 + 8, have = 0;
      for (var i = start; i < start + size; i++) have += heights[i];
      if (need > have) heights[start + size - 1] += need - have;
    }
    rows.forEach(function (row, i) {
      if (lay[i].groupStart) stretch(i, lay[i].groupSize, row.description, FORM_WIDTHS[2]);
      if (lay[i].aspectStart) stretch(i, lay[i].aspectSize, row.aspect, FORM_WIDTHS[4]);
    });
    rows.forEach(function (row, i) {
      var r = FIRST_ROW + i, L = lay[i], cells = rowCells(row, L.no, lang);
      sh.row(r, heights[i]);
      cells.forEach(function (v, k) {
        var c = k + 1, style = LEFT_COLS.indexOf(k) !== -1 ? S.tdL : S.tdC;
        if (k === 0 || k === 1) {
          if (L.groupStart) sh.block(c, r, c, r + L.groupSize - 1, style, v);
          return;
        }
        if (k === 3) {
          if (L.aspectStart) sh.block(c, r, c, r + L.aspectSize - 1, style, v);
          return;
        }
        sh.set(c, r, style, v, k === 7);
      });
    });
    // Number cells: write No. as a number in the merged block's first cell
    rows.forEach(function (row, i) { if (lay[i].groupStart) sh.set(1, FIRST_ROW + i, S.tdC, lay[i].no, true); });

    // Sign-off: Prepared C:E, Reviewed F:H, Approved I:L
    var so = FIRST_ROW + Math.max(rows.length, 1) + 1;
    var parts = [[2, 4, "prepared"], [5, 7, "reviewed"], [8, 11, "approved"]];
    [48.75, 31.5, 31.5, 15].forEach(function (ht, i) { sh.row(so + i, ht); });
    parts.forEach(function (p) {
      sh.block(p[0], so, p[1], so, S.sign, t("signoff." + p[2]) + " :");
      sh.block(p[0], so + 1, p[1], so + 1, S.sign, t("signoff.name") + " : " + (h[p[2] + "Name"] || ""));
      sh.block(p[0], so + 2, p[1], so + 2, S.sign, t("signoff.designation") + " : " + (h[p[2] + "Designation"] || ""));
      sh.block(p[0], so + 3, p[1], so + 3, S.note, t("xlsx.note") + " – " + t("signoff." + p[2] + "Note"));
    });

    var footer = '&amp;L' + esc(String(h.refNo || h.project || "").replace(/&/g, "&&")) + '&amp;R' + esc(t("xlsx.page", { p: "&P", n: "&N" }));
    return sh.xml({ paper: 8, orientation: "landscape", freezeRow: HEAD_ROW, zoom: 70, tabSelected: true, footer: footer });
  }

  // ------------------------------------------------------------------ sheet 2: Evaluation Guide
  function buildGuideXml(lang) {
    function t(k) { return I18n.t(k, null, lang); }
    function pick(o) { return o[lang] || o.en; }
    var g = new Sheet(GUIDE_WIDTHS);
    g.row(1, 24); g.block(0, 1, 5, 1, S.gTitle, t("xlsx.guideTitle"));
    g.row(3, 30); g.block(0, 3, 5, 3, S.gText, t("xlsx.guideFormula"));

    var r = 5;
    function table(title, items) {
      g.row(r, 20); g.set(0, r, S.gTh, title); g.block(1, r, 5, r, S.gTh, t("xlsx.description")); r++;
      items.forEach(function (it) {
        g.row(r, Math.max(20, lineCount(it[1], g.width(1, 5)) * 13 + 7));
        g.set(0, r, S.gLabel, it[0]); g.block(1, r, 5, r, S.gText, it[1]); r++;
      });
      r++;
    }
    table(t("matrix.likelihood"), Matrix.likelihood.map(function (l) { return [l.value + " – " + pick(l.label), pick(l.description)]; }));
    table(t("matrix.severity"), Matrix.severity.map(function (s) { return [s.value + " – " + pick(s.label), pick(s.description)]; }));

    g.row(r, 22); g.block(0, r, 5, r, S.gTitle, t("matrix.grid")); r++;
    g.row(r, 20); g.set(0, r, S.gTh, "L \\ S");
    for (var s = 1; s <= 5; s++) g.set(s, r, S.gTh, s, true);
    r++;
    Matrix.likelihood.forEach(function (l) {
      g.row(r, 30); g.set(0, r, S.gTh, l.value);
      Matrix.grid[l.value].forEach(function (cat, k) { g.set(k + 1, r, S[cat], l.value + (k + 1) + " " + t("cat." + cat)); });
      r++;
    });
    r++;
    g.row(r, 22); g.block(0, r, 5, r, S.gTitle, t("matrix.significance")); r++;
    Matrix.significance.forEach(function (x, i) {
      var text = (i + 1) + ". " + pick(x);
      g.row(r, Math.max(18, lineCount(text, g.width(0, 5)) * 13 + 6)); g.block(0, r, 5, r, S.gText, text); r++;
    });
    var cond = t("matrix.conditions") + ": " + Matrix.conditions.map(function (c) { return c.value + " = " + pick(c.label); }).join("; ");
    r++;
    g.row(r, Math.max(18, lineCount(cond, g.width(0, 5)) * 13 + 6)); g.block(0, r, 5, r, S.gText, cond); r++;
    var src = pick(Matrix.source);
    g.row(r, Math.max(18, lineCount(src, g.width(0, 5)) * 13 + 6)); g.block(0, r, 5, r, S.gText, src);
    return g.xml({ paper: 9, orientation: "portrait" });
  }

  // ------------------------------------------------------------------ package
  function parts(assessment, lang) {
    var R = "http://schemas.openxmlformats.org/package/2006/relationships";
    var OD = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    var WS = "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml";
    var form = esc(I18n.t("xlsx.sheetForm", null, lang)), guide = esc(I18n.t("xlsx.sheetGuide", null, lang));
    return [
      ["[Content_Types].xml", X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="' + WS + '"/>' +
        '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="' + WS + '"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ["_rels/.rels", X + '<Relationships xmlns="' + R + '"><Relationship Id="rId1" Type="' + OD + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ["xl/workbook.xml", X + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + OD + '">' +
        '<sheets><sheet name="' + form + '" sheetId="1" r:id="rId1"/><sheet name="' + guide + '" sheetId="2" r:id="rId2"/></sheets>' +
        '<definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">\'' + form + '\'!$2:$' + HEAD_ROW + '</definedName></definedNames></workbook>'],
      ["xl/_rels/workbook.xml.rels", X + '<Relationships xmlns="' + R + '">' +
        '<Relationship Id="rId1" Type="' + OD + '/worksheet" Target="worksheets/sheet1.xml"/>' +
        '<Relationship Id="rId2" Type="' + OD + '/worksheet" Target="worksheets/sheet2.xml"/>' +
        '<Relationship Id="rId3" Type="' + OD + '/styles" Target="styles.xml"/></Relationships>'],
      ["xl/styles.xml", STYLES],
      ["xl/worksheets/sheet1.xml", buildSheetXml(assessment, lang)],
      ["xl/worksheets/sheet2.xml", buildGuideXml(lang)]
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

  return { MIME: MIME, buildXlsx: buildXlsx, buildSheetXml: buildSheetXml, buildGuideXml: buildGuideXml,
    layout: layout, rowCells: rowCells, columnHeaders: columnHeaders, crc32: crc32, esc: esc, fileName: fileName };
}());

if (typeof module !== "undefined" && module.exports) { module.exports = EairXlsx; }
