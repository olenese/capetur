/* capetur.no – all innhold ligger i /data/*.json */
(() => {
  const TRIP_START = new Date("2027-03-17T17:30:00+01:00");
  const TRIP_END = new Date("2027-04-08T14:00:00+02:00");
  const MONTHS = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
  const WEEKDAYS = ["søn", "man", "tir", "ons", "tor", "fre", "lør"];

  const $ = (s) => document.querySelector(s);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const getJSON = (url) => fetch(url, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : []));
  const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Nedtelling ---------- */
  function tick() {
    const el = $("#countdown");
    const now = new Date();
    if (now >= TRIP_START && now <= TRIP_END) {
      const day = Math.floor((now - new Date(2027, 2, 17)) / 864e5) + 1;
      el.innerHTML = `<span class="msg">Dag ${day} av 23 – vi er her! ☀️</span>`;
      return;
    }
    if (now > TRIP_END) {
      el.innerHTML = `<span class="msg">Takk for turen, Cape Town ♥</span>`;
      return;
    }
    let s = Math.floor((TRIP_START - now) / 1000);
    const parts = [["dager", 86400], ["timer", 3600], ["min", 60], ["sek", 1]].map(([lbl, n]) => {
      const v = Math.floor(s / n); s -= v * n; return [v, lbl];
    });
    el.innerHTML = parts.map(([v, l]) =>
      `<div class="unit"><span class="num">${v}</span><span class="lbl">${l}</span></div>`).join("");
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Reiseplan ---------- */
  async function renderTimeline() {
    const plan = await getJSON("data/reiseplan.json");
    const byDate = Object.fromEntries(plan.map((d) => [d.date, d]));
    const todayIso = isoDate(new Date());
    const out = [];

    for (let d = new Date(2027, 2, 17); d <= new Date(2027, 3, 8); d.setDate(d.getDate() + 1)) {
      const iso = isoDate(d);
      const item = byDate[iso] || {};
      const classes = ["day"];
      if (item.secret) classes.push("secret");
      if (iso === todayIso) classes.push("today");

      let card;
      if (item.secret) {
        const stars = Array.from({ length: 18 }, () =>
          `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(Math.random() * 3).toFixed(2)}s"></i>`).join("");
        card = `<div class="stars">${stars}</div>
          <h3><span class="lock">🔒</span>? ? ?</h3>
          <p>${esc(item.teaser || "Denne dagen er hemmelig. Mer får du ikke vite.")}</p>`;
      } else if (item.title) {
        const tags = (item.tags || []).map((t) =>
          `<span class="tag ${/fly/i.test(t) ? "flight" : ""}">${esc(t)}</span>`).join("");
        card = `${item.where ? `<div class="where">${esc(item.where)}</div>` : ""}
          <h3>${esc(item.title)}</h3>
          ${item.text ? `<p>${esc(item.text)}</p>` : ""}
          ${tags ? `<div style="margin-top:.6rem">${tags}</div>` : ""}`;
      } else {
        card = `<h3>Åpen dag</h3><p><span class="tag open">Fri flyt</span></p>`;
      }

      out.push(`<div class="${classes.join(" ")}">
        <div class="day-date"><span class="d">${d.getDate()}</span><span class="m">${MONTHS[d.getMonth()]} · ${WEEKDAYS[d.getDay()]}</span></div>
        <div class="day-card">${card}</div>
      </div>`);
    }
    $("#timeline").innerHTML = out.join("");
  }

  /* ---------- Idébank ---------- */
  const STORE = "capetur-done-v1";
  const loadDone = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const saveDone = (v) => { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch {} };

  async function renderIdeas() {
    const ideas = await getJSON("data/ideer.json");
    const done = loadDone();
    const cats = ["Alle", ...new Set(ideas.map((i) => i.category))];
    let active = "Alle";

    const isDone = (i) => (i.id in done ? done[i.id] : !!i.done);

    function draw() {
      const shown = ideas.filter((i) => active === "Alle" || i.category === active);
      const count = ideas.filter(isDone).length;
      $("#filters").innerHTML = cats.map((c) =>
        `<button class="${c === active ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")
        + `<span class="progress">${count} av ${ideas.length} gjort</span>`;
      $("#ideas").innerHTML = shown.map((i) => `
        <div class="idea ${isDone(i) ? "done" : ""}" data-id="${esc(i.id)}" role="checkbox" aria-checked="${isDone(i)}" tabindex="0">
          <span class="emoji">${i.emoji || "✨"}</span>
          <div><h3>${esc(i.title)}</h3>${i.note ? `<p>${esc(i.note)}</p>` : ""}</div>
          <span class="check">✓</span>
        </div>`).join("");
    }

    $("#filters").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      active = b.dataset.cat; draw();
    });
    const toggle = (el) => {
      const i = ideas.find((x) => x.id === el.dataset.id);
      done[i.id] = !isDone(i); saveDone(done); draw();
    };
    $("#ideas").addEventListener("click", (e) => { const el = e.target.closest(".idea"); if (el) toggle(el); });
    $("#ideas").addEventListener("keydown", (e) => {
      const el = e.target.closest(".idea");
      if (el && (e.key === " " || e.key === "Enter")) { e.preventDefault(); toggle(el); }
    });
    draw();
  }

  /* ---------- Dagbok ---------- */
  async function renderJournal() {
    const entries = (await getJSON("data/dagbok.json"))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    if (!entries.length) {
      $("#journal").innerHTML = `<div class="empty"><span class="big">Dagboka åpner 17. mars</span>
        Her kommer bilder og historier fra turen.</div>`;
      return;
    }
    $("#journal").innerHTML = entries.map((e) => {
      const d = new Date(e.date + "T12:00:00");
      const paras = String(e.text || "").split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("");
      const photos = (e.photos || []).map((p) => {
        const o = typeof p === "string" ? { src: p, thumb: p } : p;
        const dim = o.w ? ` width="${o.w}" height="${o.h}"` : "";
        return `<img src="${esc(o.thumb || o.src)}" data-full="${esc(o.src)}"${dim} alt="${esc(e.title || "")}" loading="lazy">`;
      }).join("");
      return `<article class="entry">
        <div><time datetime="${esc(e.date)}">${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}</time>
        ${e.title ? `<h3>${esc(e.title)}</h3>` : ""}<div class="body">${paras}</div></div>
        ${photos ? `<div class="photos">${photos}</div>` : ""}
      </article>`;
    }).join("");

    $("#journal").addEventListener("click", (e) => {
      if (e.target.tagName !== "IMG") return;
      const lb = document.createElement("div");
      lb.className = "lightbox";
      lb.innerHTML = `<img src="${esc(e.target.dataset.full || e.target.src)}" alt="">`;
      lb.onclick = () => lb.remove();
      document.body.appendChild(lb);
    });
  }

  renderTimeline();
  renderIdeas();
  renderJournal();
})();
