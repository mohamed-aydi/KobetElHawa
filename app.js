/**
 * KobetElHawa — Logique applicative (app.js)
 * Dépend de : js/data.js (PROJECT_DATA) et js/viewer3d.js (Kobbet3DViewer)
 * Aucune bibliothèque externe. Hébergement statique (GitHub Pages) compatible.
 */
(function () {
  "use strict";

  const D = window.PROJECT_DATA || (typeof PROJECT_DATA !== "undefined" ? PROJECT_DATA : null);
  if (!D) {
    console.error("PROJECT_DATA introuvable : vérifiez que js/data.js est chargé avant app.js");
    return;
  }

  /* ------------------------------------------------------------------ */
  /* Utilitaires                                                         */
  /* ------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem("kobetelhawa:" + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("kobetelhawa:" + key, JSON.stringify(value)); } catch (e) { /* mode privé */ }
    }
  };

  const RISK_LABEL = { critique: "Critique", eleve: "Élevé", moyen: "Moyen", faible: "Faible" };

  function toast(message, type) {
    const box = $("#toast-container");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "toast" + (type === "warning" ? " toast-warning" : "");
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => el.classList.add("toast-hide"), 2600);
    setTimeout(() => el.remove(), 3000);
  }

  /* ------------------------------------------------------------------ */
  /* Logo ENIS : repli propre si ENIS.png est absent              */
  /* ------------------------------------------------------------------ */
  const LOGO_FALLBACK =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<circle cx="50" cy="50" r="48" fill="#fff" stroke="#B91C1C" stroke-width="4"/>' +
      '<text x="50" y="58" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="26" fill="#B91C1C">ENIS</text>' +
      "</svg>"
    );
  $$('img[src$="ENIS.png"]').forEach((img) => {
    img.addEventListener("error", function onErr() {
      img.removeEventListener("error", onErr);
      img.src = LOGO_FALLBACK;
    });
    if (img.complete && img.naturalWidth === 0) img.src = LOGO_FALLBACK;
  });

  /* ------------------------------------------------------------------ */
  /* Navigation : menu mobile + lien actif au défilement                 */
  /* ------------------------------------------------------------------ */
  const menuBtn = $("#mobile-menu-btn");
  const navLinks = $("#nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    $$(".nav-link", navLinks).forEach((a) =>
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      })
    );
  }

  const sections = $$("main section[id]");
  const links = $$(".nav-link");
  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id));
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* ------------------------------------------------------------------ */
  /* PHASE 1 : Chronologie + tableau des caractéristiques                */
  /* ------------------------------------------------------------------ */
  const tlTabs = $("#timeline-tabs");
  const tlDetail = $("#timeline-detail");

  function showTimeline(index) {
    const item = D.timeline[index];
    if (!item || !tlDetail) return;
    $$(".timeline-pill", tlTabs).forEach((b, i) => {
      b.classList.toggle("active", i === index);
      b.setAttribute("aria-selected", String(i === index));
    });
    tlDetail.innerHTML =
      '<div class="timeline-card-header">' +
      '<span class="mono-badge">' + esc(item.year) + "</span>" +
      '<span class="phase-tag">' + esc(item.phase) + "</span></div>" +
      "<h3>" + esc(item.title) + "</h3>" +
      "<p>" + esc(item.description) + "</p>" +
      (item.image ? '<figure class="tl-fig"><img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" loading="lazy"><figcaption>Photo : cahier des charges CED ENIT 8.0</figcaption></figure>' : "");
  }

  if (tlTabs) {
    tlTabs.innerHTML = D.timeline
      .map(
        (t, i) =>
          '<button type="button" class="timeline-pill" role="tab" data-index="' + i + '" aria-selected="false">' +
          '<span class="pill-year">' + esc(t.year) + "</span>" +
          '<span class="pill-label">' + esc(t.phase) + "</span></button>"
      )
      .join("");
    tlTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".timeline-pill");
      if (btn) showTimeline(Number(btn.dataset.index));
    });
    showTimeline(D.timeline.length - 1);
  }

  const specsBody = $("#specs-table-body");
  if (specsBody) {
    specsBody.innerHTML = D.specs
      .map(
        (s) =>
          "<tr><td><strong>" + esc(s.element) + "</strong></td><td>" + esc(s.construction) +
          "</td><td>" + esc(s.dimensions) + "</td></tr>"
      )
      .join("");
  }

  /* ------------------------------------------------------------------ */
  /* PHASE 2 : Cartographie des pathologies                              */
  /* ------------------------------------------------------------------ */
  const fZone = $("#filter-zone");
  const fRisk = $("#filter-risk");
  const fSearch = $("#pathology-search");
  const grid = $("#pathology-grid");
  const countEl = $("#pathology-count");

  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function renderPathologies() {
    if (!grid) return;
    const zone = fZone ? fZone.value : "all";
    const risk = fRisk ? fRisk.value : "all";
    const q = fSearch ? norm(fSearch.value.trim()) : "";

    const list = D.pathologies.filter((p) => {
      if (zone !== "all" && p.zone !== zone) return false;
      if (risk !== "all" && p.risk !== risk) return false;
      if (q) {
        const hay = norm([p.title, p.zoneLabel, p.constat, p.mecanisme, p.consequence].join(" "));
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    $$(".svg-zone").forEach((g) => g.classList.toggle("active", zone !== "all" && g.dataset.zone === zone));

    if (countEl) {
      countEl.textContent = list.length + " pathologie" + (list.length > 1 ? "s" : "") + " affichée" +
        (list.length > 1 ? "s" : "") + " sur " + D.pathologies.length;
    }

    grid.innerHTML = list.length
      ? list
          .map(
            (p) =>
              '<article class="pathology-card risk-' + esc(p.risk) + '">' +
              '<div class="pathology-top"><span class="zone-chip">' + esc(p.id) + " · " + esc(p.zoneLabel) + "</span>" +
              '<span class="risk-badge risk-' + esc(p.risk) + '">' + esc((RISK_LABEL[p.risk] || p.risk).toUpperCase()) + "</span></div>" +
              "<h4>" + esc(p.title) + "</h4>" +
              (p.photo ? '<img class="path-photo" src="' + esc(p.photo) + '" alt="' + esc(p.title) + '" loading="lazy">' : "") +
              '<dl class="pathology-dl">' +
              "<div><dt>Constat</dt><dd>" + esc(p.constat) + "</dd></div>" +
              "<div><dt>Mécanisme</dt><dd>" + esc(p.mecanisme) + "</dd></div>" +
              "<div><dt>Conséquence</dt><dd>" + esc(p.consequence) + "</dd></div>" +
              "</dl></article>"
          )
          .join("")
      : '<p class="muted-note">Aucune pathologie ne correspond à ces filtres.</p>';
  }

  function setZone(zone) {
    if (!fZone) return;
    // Un second clic sur la zone active retire le filtre
    fZone.value = fZone.value === zone ? "all" : zone;
    renderPathologies();
  }

  [fZone, fRisk].forEach((el) => el && el.addEventListener("change", renderPathologies));
  if (fSearch) fSearch.addEventListener("input", renderPathologies);
  const resetPath = $("#reset-pathologies");
  if (resetPath) {
    resetPath.addEventListener("click", () => {
      if (fZone) fZone.value = "all";
      if (fRisk) fRisk.value = "all";
      if (fSearch) fSearch.value = "";
      renderPathologies();
    });
  }
  $$(".svg-zone").forEach((g) => {
    g.addEventListener("click", () => setZone(g.dataset.zone));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setZone(g.dataset.zone);
      }
    });
  });
  renderPathologies();

  /* Programme d'investigations (progression sauvegardée) */
  const invList = $("#investigation-list");
  const invFill = $("#inv-progress-fill");
  const invText = $("#inv-progress-text");
  let invDone = new Set(store.get("investigations", []));

  function renderInvestigations() {
    if (!invList) return;
    invList.innerHTML = D.investigations
      .map(
        (inv) =>
          '<label class="inv-item' + (invDone.has(inv.id) ? " done" : "") + '">' +
          '<input type="checkbox" data-id="' + esc(inv.id) + '"' + (invDone.has(inv.id) ? " checked" : "") + ">" +
          '<span><span class="inv-cat">' + esc(inv.category) + '</span><span class="inv-label">' + esc(inv.label) + "</span></span></label>"
      )
      .join("");
    updateInvProgress();
  }
  function updateInvProgress() {
    const total = D.investigations.length;
    const n = D.investigations.filter((i) => invDone.has(i.id)).length;
    const pct = Math.round((n / total) * 100);
    if (invFill) invFill.style.width = pct + "%";
    if (invText) invText.textContent = n + "/" + total + " investigations validées (" + pct + "%)";
  }
  if (invList) {
    invList.addEventListener("change", (e) => {
      const cb = e.target.closest('input[type="checkbox"]');
      if (!cb) return;
      if (cb.checked) invDone.add(cb.dataset.id); else invDone.delete(cb.dataset.id);
      cb.closest(".inv-item").classList.toggle("done", cb.checked);
      store.set("investigations", Array.from(invDone));
      updateInvProgress();
    });
    renderInvestigations();
  }

  /* ------------------------------------------------------------------ */
  /* PHASE 3 : Simulateur multicritère des variantes                     */
  /* ------------------------------------------------------------------ */
  const CRITERIA = [
    { key: "securite", label: "Sécurité", def: 30 },
    { key: "durabilite", label: "Durabilité", def: 25 },
    { key: "faisabilite", label: "Faisabilité", def: 15 },
    { key: "cout", label: "Coût", def: 15 },
    { key: "patrimoine", label: "Patrimoine", def: 15 }
  ];
  const weights = {};
  CRITERIA.forEach((c) => (weights[c.key] = c.def));

  const vBody = $("#variants-table-body");
  const vDetail = $("#variant-detail-box");
  const canvas = $("#variants-chart");
  let selectedVariant = "HYB";
  let lastRanked = [];

  function computeRanking() {
    const total = CRITERIA.reduce((a, c) => a + weights[c.key], 0);
    return D.variants
      .map((v) => {
        const score = total > 0
          ? CRITERIA.reduce((a, c) => a + weights[c.key] * v.scores[c.key], 0) / total
          : 0;
        return Object.assign({}, v, { total: score });
      })
      .sort((a, b) => b.total - a.total);
  }

  function renderVariantTable() {
    if (!vBody) return;
    vBody.innerHTML = lastRanked
      .map(
        (v, i) =>
          '<tr data-id="' + esc(v.id) + '" class="' + (v.recommended ? "row-recommended " : "") +
          (v.id === selectedVariant ? "row-selected" : "") + '">' +
          "<td><strong>#" + (i + 1) + "</strong></td>" +
          "<td><strong>" + esc(v.code) + "</strong> — " + esc(v.name) +
          (v.recommended ? '<span class="rec-tag">Retenue</span>' : "") + "</td>" +
          CRITERIA.map((c) => "<td>" + v.scores[c.key] + "</td>").join("") +
          '<td class="score-cell">' + v.total.toFixed(1) + "</td></tr>"
      )
      .join("");
  }

  function renderVariantDetail() {
    if (!vDetail) return;
    const v = lastRanked.find((x) => x.id === selectedVariant) || lastRanked[0];
    if (!v) return;
    const rank = lastRanked.indexOf(v) + 1;
    vDetail.innerHTML =
      '<div class="variant-detail-header"><div>' +
      '<span class="mono-badge' + (v.recommended ? " badge-yellow" : "") + '">' + esc(v.code) + " · Rang " + rank + "/" + lastRanked.length + "</span>" +
      "<h4>" + esc(v.name) + "</h4></div>" +
      '<div class="variant-score-pill">' + v.total.toFixed(1) + "<span> /100</span></div></div>" +
      '<div class="variant-detail-grid">' +
      "<div><strong>Objectif</strong><br>" + esc(v.objective) + "</div>" +
      "<div><strong>Points forts</strong><br>" + esc(v.strength) + "</div>" +
      "<div><strong>Limites</strong><br>" + esc(v.limit) + "</div></div>" +
      '<div class="mini-bars">' +
      CRITERIA.map((c) => "<span>" + c.label + " : <strong>" + v.scores[c.key] + "</strong></span>").join("") +
      "</div>";
  }

  function drawChart() {
    if (!canvas || !lastRanked.length) return;
    const wrap = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.max(280, wrap.clientWidth);
    const rowH = 34;
    const H = lastRanked.length * rowH + 16;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const labelW = Math.min(150, W * 0.38);
    const valW = 44;
    const barMax = W - labelW - valW - 12;
    ctx.textBaseline = "middle";

    lastRanked.forEach((v, i) => {
      const y = 8 + i * rowH;
      const cy = y + rowH / 2 - 3;
      const w = (v.total / 100) * barMax;

      ctx.font = (v.recommended ? "700 " : "500 ") + "12px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillStyle = "#0B2545";
      ctx.textAlign = "left";
      ctx.fillText(v.code, 4, cy);

      ctx.fillStyle = "#EEF2F7";
      ctx.fillRect(labelW, cy - 9, barMax, 18);
      ctx.fillStyle = v.recommended ? "#F4B400" : (v.id === selectedVariant ? "#134074" : "#1D63B8");
      ctx.fillRect(labelW, cy - 9, w, 18);

      ctx.font = "700 12px 'JetBrains Mono', ui-monospace, monospace";
      ctx.fillStyle = "#0B2545";
      ctx.textAlign = "left";
      ctx.fillText(v.total.toFixed(1), labelW + barMax + 8, cy);
    });
  }

  function updateSimulator() {
    lastRanked = computeRanking();
    renderVariantTable();
    renderVariantDetail();
    drawChart();
  }

  CRITERIA.forEach((c) => {
    const input = $("#w-" + c.key);
    const out = $("#val-" + c.key);
    if (!input) return;
    input.addEventListener("input", () => {
      weights[c.key] = Number(input.value);
      if (out) out.textContent = input.value + "%";
      updateSimulator();
    });
  });

  const resetW = $("#reset-weights");
  if (resetW) {
    resetW.addEventListener("click", () => {
      CRITERIA.forEach((c) => {
        weights[c.key] = c.def;
        const input = $("#w-" + c.key);
        const out = $("#val-" + c.key);
        if (input) input.value = c.def;
        if (out) out.textContent = c.def + "%";
      });
      updateSimulator();
      toast("Pondérations réinitialisées (30 / 25 / 15 / 15 / 15)");
    });
  }

  if (vBody) {
    vBody.addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-id]");
      if (!tr) return;
      selectedVariant = tr.dataset.id;
      renderVariantTable();
      renderVariantDetail();
      drawChart();
    });
  }
  updateSimulator();

  /* ------------------------------------------------------------------ */
  /* PHASE 4 : Maquette 3D, plans, phasage                               */
  /* ------------------------------------------------------------------ */
  let viewer = null;
  if (typeof Kobbet3DViewer === "function" && $("#kobbet-3d-canvas")) {
    viewer = new Kobbet3DViewer("kobbet-3d-canvas");

    const CAPTIONS = {
      solution:
        "Mode Solution ENIS : Chemisage BA marin des 76 pilotis + Micropieux forés profonds + Longrines de transfert + Passerelle vitrée & dépose des locaux parasites.",
      actuel:
        "Mode État Actuel : corrosion critique en zone de marnage (Cl⁻), renfort métallique rouillé sous dalle, constructions anarchiques en Terrasse Ouest."
    };
    const caption = $("#v3d-caption");
    const btnActuel = $("#mode-actuel");
    const btnSolution = $("#mode-solution");

    function setMode(mode) {
      viewer.setMode(mode);
      if (btnActuel) btnActuel.classList.toggle("active", mode === "actuel");
      if (btnSolution) btnSolution.classList.toggle("active", mode === "solution");
      if (caption) caption.textContent = CAPTIONS[mode];
    }
    if (btnActuel) btnActuel.addEventListener("click", () => setMode("actuel"));
    if (btnSolution) btnSolution.addEventListener("click", () => setMode("solution"));

    const bind = (id, fn) => { const el = $(id); if (el) el.addEventListener("click", fn); };
    bind("#v3d-zoom-in", () => viewer.zoomIn());
    bind("#v3d-zoom-out", () => viewer.zoomOut());
    bind("#v3d-reset", () => viewer.resetView());
    bind("#v3d-autorotate", () => viewer.toggleAutoRotate());

    $$(".layer-toggle").forEach((cb) =>
      cb.addEventListener("change", () => viewer.setLayer(cb.dataset.layer, cb.checked))
    );
  }

  /* Onglets des plans */
  const planTabs = $$(".plan-tab");
  planTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      planTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
      });
      $$(".plan-panel").forEach((p) => p.classList.toggle("active", p.id === "plan-" + tab.dataset.plan));
    });
  });

  /* Phasage des travaux */
  const wp = $("#work-phases-grid");
  if (wp) {
    wp.innerHTML = D.workPhases
      .map(
        (p) =>
          '<div class="work-phase-card"><div class="wp-head"><span class="wp-num">' + esc(p.num) +
          '</span><span class="wp-dur">' + esc(p.duration) + "</span></div><h4>" + esc(p.title) +
          "</h4><p>" + esc(p.details) + "</p></div>"
      )
      .join("");
  }

  /* ------------------------------------------------------------------ */
  /* PHASE 5 : Équipe & notes jury (sauvegarde locale du navigateur)     */
  /* ------------------------------------------------------------------ */
  let team = store.get("team", []);
  let notes = store.get("notes", []);
  const teamGrid = $("#team-grid");
  const notesList = $("#jury-notes-list");

  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("") || "?";
  }

  function renderTeam() {
    if (!teamGrid) return;
    teamGrid.innerHTML = team.length
      ? team
          .map(
            (m, i) =>
              '<div class="team-card"><div class="team-avatar">' + esc(initials(m.name)) + '</div>' +
              '<div class="team-info"><h4>' + esc(m.name) + '</h4><span class="team-role">' + esc(m.role) + "</span>" +
              (m.email ? '<span class="team-email">' + esc(m.email) + "</span>" : "") + "</div>" +
              '<button type="button" class="btn-icon-danger" data-remove="' + i + '" aria-label="Retirer ' + esc(m.name) + '">&times;</button></div>'
          )
          .join("")
      : '<div class="team-empty">Aucun membre pour le moment. Ajoutez les membres de l\'équipe ENIS avec le formulaire ci-dessous.</div>';
  }

  if (teamGrid) {
    teamGrid.addEventListener("click", (e) => {
      const b = e.target.closest("[data-remove]");
      if (!b) return;
      team.splice(Number(b.dataset.remove), 1);
      store.set("team", team);
      renderTeam();
    });
    renderTeam();
  }

  const teamForm = $("#team-form");
  if (teamForm) {
    teamForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#member-name").value.trim();
      const role = $("#member-role").value.trim();
      const email = $("#member-email").value.trim();
      const err = $("#team-form-error");
      if (!name || !role) {
        err.textContent = "Le nom et le rôle sont obligatoires.";
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        err.textContent = "Adresse e-mail invalide.";
        return;
      }
      err.textContent = "";
      team.push({ name, role, email });
      store.set("team", team);
      teamForm.reset();
      renderTeam();
      toast("Membre ajouté : " + name);
    });
  }

  function download(filename, text) {
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const exportBtn = $("#team-export-btn");
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      if (!team.length) { toast("Aucun membre à exporter.", "warning"); return; }
      download("equipe-enis-kobetelhawa.json", JSON.stringify(team, null, 2));
    });
  }
  const importInput = $("#team-import-input");
  if (importInput) {
    importInput.addEventListener("change", () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!Array.isArray(data)) throw new Error("format");
          const clean = data
            .filter((m) => m && typeof m.name === "string" && typeof m.role === "string")
            .map((m) => ({ name: m.name.slice(0, 80), role: m.role.slice(0, 120), email: String(m.email || "").slice(0, 120) }));
          if (!clean.length) throw new Error("vide");
          team = clean;
          store.set("team", team);
          renderTeam();
          toast(clean.length + " membre(s) importé(s)");
        } catch (e) {
          toast("Fichier JSON invalide.", "warning");
        }
        importInput.value = "";
      };
      reader.readAsText(file);
    });
  }

  function renderNotes() {
    if (!notesList) return;
    notesList.innerHTML = notes.length
      ? notes
          .map(
            (n, i) =>
              '<div class="note-card"><div class="note-head"><span class="mono-badge">' + esc(n.topic) +
              '</span><button type="button" class="btn-icon-danger" data-del-note="' + i + '" aria-label="Supprimer la remarque">&times;</button></div>' +
              "<p><strong>" + esc(n.author) + " :</strong> " + esc(n.message) + "</p></div>"
          )
          .join("")
      : '<p class="muted-note">Aucune remarque enregistrée pour l\'instant.</p>';
  }
  if (notesList) {
    notesList.addEventListener("click", (e) => {
      const b = e.target.closest("[data-del-note]");
      if (!b) return;
      notes.splice(Number(b.dataset.delNote), 1);
      store.set("notes", notes);
      renderNotes();
    });
    renderNotes();
  }
  const noteForm = $("#jury-note-form");
  if (noteForm) {
    noteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const author = $("#note-author").value.trim();
      const topic = $("#note-topic").value;
      const message = $("#note-message").value.trim();
      const err = $("#note-form-error");
      if (!author || !message) {
        err.textContent = "Le nom et la remarque sont obligatoires.";
        return;
      }
      err.textContent = "";
      notes.unshift({ author, topic, message });
      store.set("notes", notes);
      noteForm.reset();
      renderNotes();
      toast("Remarque enregistrée");
    });
  }

  /* ------------------------------------------------------------------ */
  /* Mode Présentation Jury (10 min)                                     */
  /* ------------------------------------------------------------------ */
  const modal = $("#jury-modal");
  const slideBox = $("#jury-slide-content");
  const counter = $("#jury-slide-counter");
  const timerEl = $("#jury-timer");
  const startBtn = $("#timer-start");
  const TOTAL_SECONDS = 600;
  let slideIndex = 0;
  let remaining = TOTAL_SECONDS;
  let timerId = null;
  let lastFocus = null;

  function renderSlide() {
    const s = D.jurySlides[slideIndex];
    if (!s || !slideBox) return;
    slideBox.innerHTML =
      '<div class="jury-slide-meta"><span class="mono-badge badge-yellow">' + esc(s.phase) +
      '</span><span class="time-alloc">Temps conseillé : ' + esc(s.timeAlloc) + "</span></div>" +
      "<h2>" + esc(s.title) + "</h2>" +
      '<p class="jury-subtitle">' + esc(s.subtitle) + "</p>" +
      '<ul class="jury-points">' + s.points.map((p) => "<li>" + esc(p) + "</li>").join("") + "</ul>" +
      '<div class="jury-tip">' + esc(s.tip) + "</div>";
    if (counter) counter.textContent = "Diapositive " + (slideIndex + 1) + " / " + D.jurySlides.length;
  }

  function formatTime(sec) {
    const abs = Math.abs(sec);
    const m = String(Math.floor(abs / 60)).padStart(2, "0");
    const s = String(abs % 60).padStart(2, "0");
    return (sec < 0 ? "+" : "") + m + ":" + s;
  }

  function renderTimer() {
    if (!timerEl) return;
    timerEl.textContent = formatTime(remaining);
    timerEl.classList.toggle("timer-warning", remaining <= 60 && remaining > 0);
    timerEl.classList.toggle("timer-over", remaining <= 0);
  }

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (startBtn) startBtn.textContent = "Démarrer";
  }

  function toggleTimer() {
    if (timerId) { stopTimer(); return; }
    if (startBtn) startBtn.textContent = "Pause";
    timerId = setInterval(() => {
      remaining -= 1;
      renderTimer();
      if (remaining === 60) toast("Il reste 1 minute !", "warning");
      if (remaining === 0) toast("Temps écoulé : concluez.", "warning");
    }, 1000);
  }

  function resetTimer() {
    stopTimer();
    remaining = TOTAL_SECONDS;
    renderTimer();
  }

  function openJury() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    renderSlide();
    renderTimer();
    const close = $("#jury-close");
    if (close) close.focus();
  }

  function closeJury() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    stopTimer();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function go(delta) {
    const n = slideIndex + delta;
    if (n < 0 || n >= D.jurySlides.length) return;
    slideIndex = n;
    renderSlide();
  }

  $$(".open-jury-mode").forEach((b) => b.addEventListener("click", openJury));
  if (startBtn) startBtn.addEventListener("click", toggleTimer);
  const resetBtn = $("#timer-reset");
  if (resetBtn) resetBtn.addEventListener("click", resetTimer);
  const closeBtn = $("#jury-close");
  if (closeBtn) closeBtn.addEventListener("click", closeJury);
  const prev = $("#jury-prev");
  const next = $("#jury-next");
  if (prev) prev.addEventListener("click", () => go(-1));
  if (next) next.addEventListener("click", () => go(1));

  document.addEventListener("keydown", (e) => {
    if (!modal || !modal.classList.contains("open")) return;
    if (e.key === "Escape") closeJury();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  });

  /* Redessiner le graphique au redimensionnement */
  let rz;
  window.addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(drawChart, 120);
  });
})();
