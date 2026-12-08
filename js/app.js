/*
 * EAIR Register UI. Depends on EAIR_MATRIX, EAIR_LIBRARY, EairI18n, EairModel, EairXlsx (loaded first).
 * DOM is built with createElement / textContent only (no innerHTML).
 */
(function () {
  "use strict";

  var Matrix = EAIR_MATRIX, Library = EAIR_LIBRARY, I18n = EairI18n, Model = EairModel, Xlsx = EairXlsx;
  var t = I18n.t;
  var IN_APP = /LinkedInApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|TikTok|musical_ly|BytedanceWebview|Snapchat|; wv\)/i
    .test(navigator.userAgent || "");

  var store = new Model.Store(window.localStorage);
  var current = null;
  var saveTimer = null, toastTimer = null;
  var libState = { query: "", cat: "" };

  function $(id) { return document.getElementById(id); }
  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function pick(o) { return (o && (o[I18n.getLang()] || o.en)) || ""; }

  // ------------------------------------------------------------------ feedback
  function toast(msg, tone) {
    var el = $("toast");
    el.textContent = msg;
    if (tone) el.setAttribute("data-tone", tone); else el.removeAttribute("data-tone");
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, tone === "error" ? 6000 : 3000);
  }
  function setStatus(ok) {
    var el = $("save-status");
    el.textContent = ok ? t("status.saved") : t("status.error");
    el.setAttribute("data-state", ok ? "saved" : "error");
  }

  // ------------------------------------------------------------------ persistence
  function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    var ok = store.save(current);
    setStatus(ok);
    if (!ok) toast(t("toast.storageError"), "error");
    return ok;
  }
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  }
  function flush() { if (saveTimer) saveNow(); }

  function loadInitial() {
    var id = store.currentId();
    current = (id && store.get(id)) || (store.list()[0] && store.get(store.list()[0].id)) || Model.create();
  }

  // ------------------------------------------------------------------ header
  function renderHeader() {
    document.querySelectorAll("[data-h]").forEach(function (input) {
      input.value = current.header[input.getAttribute("data-h")] || "";
    });
  }
  function onHeaderInput(e) {
    var key = e.target.getAttribute("data-h");
    if (!key) return;
    current.header[key] = key === "date" ? Model.cleanDate(e.target.value) : e.target.value;
    scheduleSave();
  }

  // ------------------------------------------------------------------ rows
  function optionList(kind) {
    var list = [{ value: "", text: t("select.none") }];
    if (kind === "likelihood") {
      Matrix.likelihood.forEach(function (l) { list.push({ value: l.value, text: l.value + " – " + pick(l.label) }); });
    } else {
      Matrix.severity.forEach(function (s) { list.push({ value: String(s.value), text: s.value + " – " + pick(s.label) }); });
    }
    return list;
  }
  function fillSelect(sel) {
    var kind = sel.getAttribute("data-list");
    sel.replaceChildren();
    optionList(kind).forEach(function (o) {
      var opt = make("option", null, o.text);
      opt.value = o.value;
      sel.appendChild(opt);
    });
  }

  function updateBadges(card, row) {
    var risk = Model.risk(row.likelihood, row.severity);
    var sig = Model.significance(row);
    var rb = card.querySelector(".badge-risk");
    rb.textContent = risk.code ? risk.code + " · " + t("cat." + risk.category) : t("col.risk") + ": –";
    if (risk.category) rb.setAttribute("data-cat", risk.category); else rb.removeAttribute("data-cat");
    var sb = card.querySelector(".badge-sig");
    sb.textContent = t("col.significant") + ": " + (sig.value || "–");
    sb.setAttribute("data-sig", sig.value || "");
    var why = card.querySelector(".sig-why");
    if (sig.value === "Y") {
      why.textContent = t("sig.because", { list: sig.reasons.map(function (r) { return t("sig.reason." + r); }).join(", ") });
    } else {
      why.textContent = sig.value === "N" ? "" : t("sig.pending");
    }
  }

  function buildCard(row, idx) {
    var card = $("tpl-row").content.firstElementChild.cloneNode(true);
    card.setAttribute("data-id", row.id);
    I18n.apply(card);
    card.querySelectorAll("select[data-list]").forEach(fillSelect);
    card.querySelector(".entry-no").textContent = t("row.label", { n: idx + 1 });
    card.querySelectorAll("[data-f]").forEach(function (input) {
      var f = input.getAttribute("data-f");
      if (input.type === "checkbox") input.checked = !!row[f];
      else input.value = row[f] === null || row[f] === undefined ? "" : String(row[f]);
    });
    card.querySelector('[data-act="up"]').disabled = idx === 0;
    card.querySelector('[data-act="down"]').disabled = idx === current.rows.length - 1;
    updateBadges(card, row);
    return card;
  }

  function renderRows(focusId) {
    var box = $("rows");
    box.replaceChildren();
    current.rows.forEach(function (row, i) { box.appendChild(buildCard(row, i)); });
    $("row-count").textContent = t("sheet.rows", { n: current.rows.length });
    $("empty").hidden = current.rows.length > 0;
    if (focusId) {
      var card = box.querySelector('[data-id="' + CSS.escape(focusId) + '"]');
      if (card) { card.scrollIntoView({ block: "nearest", behavior: "smooth" }); card.querySelector("textarea").focus({ preventScroll: true }); }
    }
  }

  function rowOf(target) {
    var card = target.closest(".entry");
    if (!card) return null;
    var id = card.getAttribute("data-id");
    for (var i = 0; i < current.rows.length; i++) if (current.rows[i].id === id) return { card: card, row: current.rows[i], index: i };
    return null;
  }

  function onRowInput(e) {
    var f = e.target.getAttribute("data-f");
    var hit = f && rowOf(e.target);
    if (!hit) return;
    var v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (f === "likelihood") v = v || null;
    if (f === "severity") v = v ? Number(v) : null;
    if (f === "obligation") {
      hit.row.legal = Model.syncLegal(hit.row.obligation, v, hit.row.legal);
      hit.card.querySelector('[data-f="legal"]').checked = hit.row.legal;
    }
    hit.row[f] = v;
    updateBadges(hit.card, hit.row);
    scheduleSave();
  }

  function onRowClick(e) {
    var btn = e.target.closest("[data-act]");
    var hit = btn && rowOf(btn);
    if (!hit) return;
    var act = btn.getAttribute("data-act"), i = hit.index, rows = current.rows;
    if (act === "up" && i > 0) { rows.splice(i - 1, 0, rows.splice(i, 1)[0]); }
    else if (act === "down" && i < rows.length - 1) { rows.splice(i + 1, 0, rows.splice(i, 1)[0]); }
    else if (act === "dup") {
      if (rows.length >= Model.LIMITS.rows) { toast(t("toast.rowLimit", { n: Model.LIMITS.rows }), "error"); return; }
      var copy = JSON.parse(JSON.stringify(hit.row));
      copy.id = Model.emptyRow().id;
      rows.splice(i + 1, 0, copy);
    } else if (act === "del") {
      if (!window.confirm(t("row.confirmDelete", { n: i + 1 }))) return;
      rows.splice(i, 1);
    } else return;
    saveNow();
    renderRows();
    var again = $("rows").querySelector('[data-id="' + CSS.escape(hit.row.id) + '"] [data-act="' + act + '"]');
    if (again && !again.disabled) again.focus();
  }

  function addRow(row) {
    if (current.rows.length >= Model.LIMITS.rows) { toast(t("toast.rowLimit", { n: Model.LIMITS.rows }), "error"); return false; }
    current.rows.push(row);
    saveNow();
    renderRows(row.id);
    return true;
  }

  // ------------------------------------------------------------------ evaluation guide
  function renderGuide() {
    var body = $("guide-body");
    body.replaceChildren();

    var table = make("table", "matrix");
    var cap = make("caption", null, t("matrix.grid"));
    table.appendChild(cap);
    var head = make("tr");
    head.appendChild(make("th", null, "L \\ S"));
    Matrix.severity.slice().reverse().forEach(function (s) {
      var th = make("th", null, s.value + " " + pick(s.label));
      th.scope = "col";
      head.appendChild(th);
    });
    var thead = make("thead"); thead.appendChild(head); table.appendChild(thead);
    var tbody = make("tbody");
    Matrix.likelihood.forEach(function (l) {
      var tr = make("tr");
      var th = make("th", null, l.value + " " + pick(l.label)); th.scope = "row"; tr.appendChild(th);
      Matrix.grid[l.value].forEach(function (cat, k) {
        var td = make("td", "cell", l.value + (k + 1));
        td.setAttribute("data-cat", cat);
        td.appendChild(make("span", "cell-cat", t("cat." + cat)));
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    var wrap = make("div", "matrix-wrap"); wrap.appendChild(table); body.appendChild(wrap);

    function defList(title, items) {
      var box = make("div", "guide-list");
      box.appendChild(make("h3", null, title));
      var dl = make("dl");
      items.forEach(function (it) { dl.appendChild(make("dt", null, it[0])); dl.appendChild(make("dd", null, it[1])); });
      box.appendChild(dl);
      return box;
    }
    var cols = make("div", "guide-cols");
    cols.appendChild(defList(t("matrix.likelihood"), Matrix.likelihood.map(function (l) { return [l.value + " – " + pick(l.label), pick(l.description)]; })));
    cols.appendChild(defList(t("matrix.severity"), Matrix.severity.map(function (s) { return [s.value + " – " + pick(s.label), pick(s.description)]; })));
    body.appendChild(cols);

    var sig = make("div", "guide-list");
    sig.appendChild(make("h3", null, t("matrix.significance")));
    var ol = make("ol");
    Matrix.significance.forEach(function (s) { ol.appendChild(make("li", null, pick(s))); });
    sig.appendChild(ol);
    sig.appendChild(make("h3", null, t("matrix.conditions")));
    var ul = make("ul");
    Matrix.conditions.forEach(function (c) { ul.appendChild(make("li", null, c.value + " = " + pick(c.label))); });
    sig.appendChild(ul);
    sig.appendChild(make("p", "muted", pick(Matrix.source)));
    body.appendChild(sig);
  }

  // ------------------------------------------------------------------ library dialog
  function categories() {
    var seen = [], out = [];
    Library.forEach(function (e) { if (seen.indexOf(e.category) === -1) { seen.push(e.category); out.push(e.category); } });
    return out;
  }
  function renderLibCats() {
    var box = $("lib-cats");
    box.replaceChildren();
    function chip(label, key) {
      var b = make("button", "chip", label);
      b.type = "button";
      b.setAttribute("aria-pressed", String(libState.cat === key));
      b.addEventListener("click", function () { libState.cat = key; renderLibCats(); renderLibList(); });
      box.appendChild(b);
    }
    chip(t("lib.all"), "");
    categories().forEach(function (c) { chip(pick(c), c.en); });
  }
  function renderLibList() {
    var list = $("lib-list");
    list.replaceChildren();
    var q = libState.query.trim().toLowerCase();
    var items = Library.filter(function (e) {
      if (libState.cat && e.category.en !== libState.cat) return false;
      if (!q) return true;
      return [e.aspect, e.description, e.impact, e.category].some(function (o) {
        return (o.en + " " + o.ms).toLowerCase().indexOf(q) !== -1;
      });
    });
    if (!items.length) { list.appendChild(make("li", "muted", t("lib.none"))); return; }
    items.forEach(function (e) {
      var li = make("li", "lib-item");
      var text = make("div", "lib-text");
      text.appendChild(make("strong", null, pick(e.aspect)));
      text.appendChild(make("span", "lib-meta", pick(e.description) + " · " + t("impact." + e.impactType) + " · " + e.condition));
      li.appendChild(text);
      var b = make("button", "btn btn-small", t("lib.add"));
      b.type = "button";
      b.addEventListener("click", function () {
        if (addRow(Model.rowFromLibrary(e, I18n.getLang()))) toast(t("toast.libAdded", { name: pick(e.aspect) }), "success");
      });
      li.appendChild(b);
      list.appendChild(li);
    });
  }
  function openLibrary() {
    renderLibCats();
    renderLibList();
    $("dlg-library").showModal();
    $("lib-search").focus();
  }

  // ------------------------------------------------------------------ saved dialog
  function titleOf(a) {
    var h = a.header || {};
    return [h.refNo, h.project, h.activity].filter(function (x) { return x && String(x).trim(); }).join(" · ") || t("saved.untitled");
  }
  function renderSaved() {
    var list = $("saved-list");
    list.replaceChildren();
    var all = store.list();
    if (!all.length) { list.appendChild(make("li", "muted", t("saved.empty"))); return; }
    all.forEach(function (a) {
      var li = make("li", "saved-item");
      var text = make("div", "lib-text");
      text.appendChild(make("strong", null, titleOf(a)));
      var when = a.updatedAt ? new Date(a.updatedAt).toLocaleString(I18n.getLang() === "ms" ? "ms-MY" : "en-GB") : "";
      text.appendChild(make("span", "lib-meta", t("sheet.rows", { n: (a.rows || []).length }) + (when ? " · " + when : "")));
      li.appendChild(text);
      if (a.id === current.id) {
        li.appendChild(make("span", "badge", t("saved.current")));
      } else {
        var open = make("button", "btn btn-small", t("saved.open"));
        open.type = "button";
        open.addEventListener("click", function () {
          flush();
          var got = store.get(a.id);
          if (!got) return;
          current = got;
          saveNow();
          renderAll();
          $("dlg-saved").close();
          toast(t("toast.opened"), "success");
        });
        li.appendChild(open);
        var del = make("button", "btn btn-small btn-danger", t("saved.delete"));
        del.type = "button";
        del.addEventListener("click", function () {
          if (!window.confirm(t("saved.confirmDelete", { name: titleOf(a) }))) return;
          store.remove(a.id);
          renderSaved();
          toast(t("toast.deleted"), "success");
        });
        li.appendChild(del);
      }
      list.appendChild(li);
    });
  }

  // ------------------------------------------------------------------ export / import / print
  function download(data, name, mime) {
    var blob = new Blob([data], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name; a.rel = "noopener"; a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function exportFile(kind) {
    flush();
    try {
      var name;
      if (kind === "xlsx") {
        name = Xlsx.fileName(current, "xlsx");
        download(Xlsx.buildXlsx(current, I18n.getLang()), name, Xlsx.MIME);
      } else {
        name = Xlsx.fileName(current, "json");
        download(JSON.stringify(current, null, 2) + "\n", name, "application/json;charset=utf-8");
      }
      if (IN_APP) toast(t("toast.inAppExport", { file: name }), "error");
      else toast(t("toast.exported", { file: name }), "success");
    } catch (err) {
      toast(t("toast.exportError"), "error");
    }
  }
  function onImport() {
    var file = $("file-import").files[0];
    if (!file) return;
    if (file.size > Model.LIMITS.importBytes) { toast(t("toast.importTooLarge"), "error"); return; }
    file.text().then(function (text) {
      var res = Model.parseImport(text);
      if (!res.ok) {
        var key = { version: "toast.importVersion", tooLarge: "toast.importTooLarge", tooManyRows: "toast.importTooManyRows" }[res.error] || "toast.importInvalid";
        toast(t(key), "error");
        return;
      }
      flush();
      var a = res.assessment;
      if (store.get(a.id)) a.id = Model.create().id; // never overwrite a saved register silently
      current = a;
      saveNow();
      renderAll();
      toast(t("toast.importOk"), "success");
    }, function () { toast(t("toast.importRead"), "error"); });
  }

  function buildPrintView() {
    var view = $("print-view");
    view.replaceChildren();
    var lang = I18n.getLang();
    var h = current.header;
    function fmt(d) { var v = Model.cleanDate(d); return v ? v.split("-").reverse().join("/") : ""; }
    function cell(tag, cls, text, span) {
      var n = make(tag, cls, text);
      if (span) n.colSpan = span;
      return n;
    }

    // Title block: logo box + title, as in the template
    var top = make("table", "p-top");
    var tr0 = make("tr");
    tr0.appendChild(cell("td", "p-logo", ""));
    tr0.appendChild(cell("td", "p-title", t("xlsx.formTitle")));
    tr0.appendChild(cell("td", "p-tag", "EAIR"));
    top.appendChild(tr0);
    view.appendChild(top);

    var info = make("table", "p-info");
    var b = make("tr");
    b.appendChild(cell("th", "p-band", t("xlsx.project")));
    b.appendChild(cell("th", "p-band", t("xlsx.details")));
    info.appendChild(b);
    [[t("header.project") + " : " + (h.project || ""), t("header.refNo") + " : " + (h.refNo || "")],
     [t("header.activity") + " : " + (h.activity || ""), t("header.revisionNo") + " : " + (h.revisionNo || "")],
     ["", t("header.date") + " : " + fmt(h.date)]].forEach(function (pair) {
      var tr = make("tr");
      tr.appendChild(cell("td", null, pair[0]));
      tr.appendChild(cell("td", null, pair[1]));
      info.appendChild(tr);
    });
    view.appendChild(info);

    var table = make("table", "p-table");
    var thead = make("thead");
    var g = make("tr");
    g.appendChild(cell("th", "p-band", t("group.identification"), 6));
    g.appendChild(cell("th", "p-band", t("group.assessment"), 6));
    thead.appendChild(g);
    var hr = make("tr");
    Xlsx.columnHeaders(lang).forEach(function (c) { hr.appendChild(cell("th", null, c)); });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = make("tbody");
    var lay = Xlsx.layout(current.rows);
    current.rows.forEach(function (row, i) {
      var tr = make("tr"), L = lay[i];
      Xlsx.rowCells(row, L.no, lang).forEach(function (v, c) {
        if ((c === 0 || c === 1) && !L.groupStart) return;
        if (c === 3 && !L.aspectStart) return;
        var td = cell("td", (c === 1 || c === 11) ? "l" : "c", v);
        if (c === 0 || c === 1) td.rowSpan = L.groupSize;
        if (c === 3) td.rowSpan = L.aspectSize;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    view.appendChild(table);

    var sign = make("table", "p-sign");
    var keys = ["prepared", "reviewed", "approved"];
    [function (k) { return t("signoff." + k) + " :"; },
     function (k) { return t("signoff.name") + " : " + (h[k + "Name"] || ""); },
     function (k) { return t("signoff.designation") + " : " + (h[k + "Designation"] || ""); }].forEach(function (fn) {
      var tr = make("tr");
      keys.forEach(function (k) { tr.appendChild(cell("td", null, fn(k))); });
      sign.appendChild(tr);
    });
    var notes = make("tr", "p-notes");
    keys.forEach(function (k) { notes.appendChild(cell("td", null, t("xlsx.note") + " – " + t("signoff." + k + "Note"))); });
    sign.appendChild(notes);
    view.appendChild(sign);
  }

  // ------------------------------------------------------------------ language + render
  function setLanguage(lang, remember) {
    I18n.setLang(lang);
    if (remember) I18n.storeLang(lang);
    document.documentElement.lang = lang;
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    I18n.apply(document);
    document.title = t("app.title");
    renderGuide();
    renderRows();
    if ($("dlg-library").open) { renderLibCats(); renderLibList(); }
    if ($("dlg-saved").open) renderSaved();
  }
  function renderAll() { renderHeader(); renderRows(); }

  // ------------------------------------------------------------------ wiring
  function bind() {
    $("project-form").addEventListener("input", onHeaderInput);
    document.querySelector(".signoff").addEventListener("input", onHeaderInput);
    $("rows").addEventListener("input", onRowInput);
    $("rows").addEventListener("change", onRowInput);
    $("rows").addEventListener("click", onRowClick);

    $("btn-add-row").addEventListener("click", function () { addRow(Model.emptyRow()); });
    $("btn-add-library").addEventListener("click", openLibrary);
    $("lib-search").addEventListener("input", function (e) { libState.query = e.target.value; renderLibList(); });

    $("btn-new").addEventListener("click", function () {
      if (current.rows.length && !window.confirm(t("confirm.new"))) return;
      flush();
      current = Model.create();
      saveNow();
      renderAll();
      toast(t("toast.newAssessment"), "success");
    });
    $("btn-saved").addEventListener("click", function () { flush(); renderSaved(); $("dlg-saved").showModal(); });
    $("btn-print").addEventListener("click", function () { flush(); buildPrintView(); window.print(); });
    window.addEventListener("beforeprint", buildPrintView);
    $("btn-export-xlsx").addEventListener("click", function () { exportFile("xlsx"); });
    $("btn-export-json").addEventListener("click", function () { exportFile("json"); });
    $("btn-import-json").addEventListener("click", function () { $("file-import").value = ""; $("file-import").click(); });
    $("file-import").addEventListener("change", onImport);

    document.querySelectorAll("dialog").forEach(function (d) {
      d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    });
    $("lang-toggle").addEventListener("click", function (e) {
      var b = e.target.closest(".lang-btn");
      if (b) setLanguage(b.getAttribute("data-lang"), true);
    });
    if (IN_APP) {
      $("inapp-note").hidden = false;
      $("inapp-close").addEventListener("click", function () { $("inapp-note").hidden = true; });
    }
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  }

  loadInitial();
  bind();
  renderHeader();
  setLanguage(I18n.detect(I18n.loadStoredLang(), navigator.language), false);
}());
