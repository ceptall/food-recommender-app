/* =========================================================
   오늘 뭐 먹지 — app
   ========================================================= */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const LETTERS = ["A", "B", "C", "D", "E"];

  const I18N = window.CeptallI18N;
  const T = (k, v) => I18N.t(k, v);

  /* localized menu field (fallback: Korean source) */
  function MF(m, field) {
    const pack = (window.CEPTALL_MENUS || {})[I18N.get()];
    const e = pack && pack[m.id];
    if (e && e[field] !== undefined) return e[field];
    return m[field];
  }

  function QL(key) {
    const pack = (window.CEPTALL_QUESTIONS || {})[I18N.get()];
    return (pack && pack[key]) || null;
  }

  const state = { idx: 0, answers: {}, menu: null, alts: [], locked: false };

  /* ---------- ceptall 분석: 앱 전환 이벤트 ---------- */
  // ceptall.co.kr 페이지 안 iframe으로 떠 있을 때만 부모 트래커로 보낸다.
  // 부모 tracker.js는 origin이 https://ceptall.github.io 인 type:'ceptall-track' 만 받는다.
  const TRACK_PARENT_ORIGIN = "https://ceptall.co.kr";
  const TRACK_DONE_PREFIX = "ceptall_tc_food_";
  const trackedOnce = {};

  function caTrack(kind, label) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(
          {
            type: "ceptall-track",
            target_type: kind,
            target: "food-recommender-app",
            label: String(label || "").slice(0, 80),
          },
          TRACK_PARENT_ORIGIN
        );
      }
    } catch (e) {}
  }

  // 결과 화면 도달(app_complete) — 경로(quiz/grid/link)별로 세션당 1회만 발신.
  function trackComplete(route) {
    const key = TRACK_DONE_PREFIX + route;
    if (trackedOnce[key]) return;
    trackedOnce[key] = true;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch (e) { /* storage 차단: 메모리 가드만 사용 */ }
    try { sessionStorage.setItem(key, "1"); } catch (e) {}
    caTrack("app_complete", (state.menu ? state.menu.id : "") + "/" + route);
  }

  /* ---------- art ---------- */
  const artOf = (m) => FoodArt.foodArt(m.kind, m.art);
  const artCrop = (m) => FoodArt.foodArt(m.kind, m.art, true);

  /* ---------- share ---------- */
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("on"), 2000);
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast(T("toast_copied"));
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        toast(T("toast_copied"));
      } catch (err) {
        toast(T("toast_copy_fail"));
      }
      ta.remove();
    }
  }
  function shareUrl(m) {
    return location.origin + location.pathname + "?menu=" + m.id;
  }
  function shareText(m) {
    const drink = String(MF(m, "drink")).split(" / ")[0];
    return T("share_text", {
      name: MF(m, "name"),
      desc: MF(m, "desc"),
      kcal: m.kcal,
      side: MF(m, "sides")[0],
      drink: drink,
    });
  }
  async function shareResult() {
    const m = state.menu;
    if (!m) return;
    const data = { title: T("share_title"), text: shareText(m), url: shareUrl(m) };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    copy(shareUrl(m));
  }

  /* ---------- screens ---------- */
  function show(name) {
    $$(".screen").forEach((s) => s.classList.add("hidden"));
    const el = $("#screen-" + name);
    el.classList.remove("hidden");
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
    window.scrollTo(0, 0);
  }
  function currentScreen() {
    const el = $$(".screen").find((s) => !s.classList.contains("hidden"));
    return el ? el.id.replace("screen-", "") : "intro";
  }

  /* ---------- intro ---------- */
  function renderHero() {
    const picks = [MENUS.find((m) => m.id === "malatang"), MENUS.find((m) => m.id === "salmon-sushi"), MENUS.find((m) => m.id === "cream-pasta")];
    $("#hero-stage").innerHTML = picks
      .map((m, i) => `<div class="hc ${["a", "b", "c"][i]}">${artCrop(m)}</div>`)
      .join("");
  }
  function renderStrip() {
    const picks = ["malatang", "yangnyeom-chicken", "tonkotsu", "rose-tteok", "samgyeopsal", "salmon-sushi", "pizza", "pho", "mazesoba", "cheese-katsu"];
    $("#strip").innerHTML = picks
      .map((id) => {
        const m = MENUS.find((x) => x.id === id);
        return `<div class="dish-mini"><div class="art">${artOf(m)}</div><b>${MF(m, "name")}</b></div>`;
      })
      .join("");
  }

  /* ---------- quiz ---------- */
  function renderQuiz() {
    const q = QUESTIONS[state.idx];
    const lq = QL(q.key);
    $("#quiz-progress").style.width = Math.round(((state.idx + 0.4) / QUESTIONS.length) * 100) + "%";
    $("#quiz-count").textContent = `${state.idx + 1} / ${QUESTIONS.length}`;
    $("#quiz-back").disabled = state.idx === 0;
    $("#quiz-card").innerHTML = `
      <div class="q-no">${T("q_label", { n: String(state.idx + 1).padStart(2, "0") })}</div>
      <h2 class="q-title">${lq ? lq.q : q.q}</h2>
      <div class="opts">
        ${q.a
          .map((op, i) => {
            const label = lq && lq.a[i] !== undefined ? lq.a[i] : op.t;
            return `<button class="opt" data-i="${i}" type="button">
              <span class="k">${op.e || LETTERS[i]}</span><span>${label}</span>
            </button>`;
          })
          .join("")}
      </div>`;
    $$("#quiz-card .opt").forEach((b) => b.addEventListener("click", () => choose(+b.dataset.i, b)));
  }

  function choose(i, btn) {
    if (state.locked) return;
    state.locked = true;
    const q = QUESTIONS[state.idx];
    state.answers[q.key] = q.a[i].v;
    btn.classList.add("on");
    $$("#quiz-card .opt").forEach((b) => b !== btn && b.classList.add("dim"));
    setTimeout(() => {
      state.locked = false;
      if (state.idx < QUESTIONS.length - 1) {
        state.idx++;
        renderQuiz();
      } else finish();
    }, 240);
  }

  /* ---------- scoring ---------- */
  function scoreAll() {
    const a = state.answers;
    return MENUS.map((m) => {
      let s = 0;
      if (a.people && a.people !== "all") s += m.people.includes(a.people) ? 2.4 : -0.8;
      if (typeof a.spicy === "number") s += 2.2 - Math.abs(m.spicy - a.spicy) * 1.15;
      if (a.crave) s += m.crave.includes(a.crave) ? 3 : -0.7;
      if (typeof a.price === "number")
        s += m.price <= a.price ? 2 : m.price === a.price + 1 ? -0.6 : -2.2;
      if (a.mood) s += m.moods.includes(a.mood) ? 2.3 : -0.5;
      s += Math.random() * 1.4;
      return { m, s };
    }).sort((x, y) => y.s - x.s);
  }

  function finish() {
    const ranked = scoreAll();
    const first = ranked[0].m;
    const alts = [];
    for (const r of ranked.slice(1)) {
      if (alts.length >= 2) break;
      if (r.m.kind === first.kind && alts.length === 0) continue;
      alts.push(r.m);
    }
    state.menu = first;
    state.alts = alts;
    history.replaceState(null, "", I18N.queryVars({ menu: first.id }));
    renderResult();
    show("result");
    trackComplete("quiz");
  }

  /* ---------- result ---------- */
  function mapLinks(m) {
    const q = encodeURIComponent(T("map_q", { name: MF(m, "name") }));
    return {
      naver: `https://map.naver.com/p/search/${q}`,
      kakao: `https://map.kakao.com/?q=${q}`,
    };
  }

  function renderResult() {
    const m = state.menu;
    if (!m) return;
    const links = mapLinks(m);
    const sides = MF(m, "sides");
    $("#result-art").innerHTML = artOf(m) + `<span class="dish-emoji">${m.emoji}</span>`;
    $("#result-content").innerHTML = `
      <div class="result-label" style="margin-top:18px">${T("result_menu")}</div>
      <h2 class="result-name">${MF(m, "name")}</h2>
      <p class="result-tag">${MF(m, "desc")}</p>
      <div class="meta-row">
        <span class="meta">🔥 ${m.kcal} kcal</span>
        <span class="meta">${T("spicy_" + m.spicy)}</span>
        <span class="meta">${"💰".repeat(m.price)} ${T("price_" + m.price)}</span>
      </div>

      <div class="card">
        <h3><span class="ico">🍟</span>${T("card_side")}</h3>
        <ul class="list">
          <li><span class="n">+</span><div><b>${sides[0]}</b></div></li>
          <li><span class="n">+</span><div><b>${sides[1]}</b></div></li>
          <li><span class="n">🥤</span><div><b>${MF(m, "drink")}</b></div></li>
        </ul>
      </div>

      <div class="card">
        <h3><span class="ico">💡</span>${T("card_tip")}</h3>
        <p>${MF(m, "tip")}</p>
      </div>

      <div class="card">
        <h3><span class="ico">📍</span>${T("card_map")}</h3>
        <p style="font-size:12.5px;color:var(--muted)">${T("map_note", { name: MF(m, "name") })}</p>
        <div class="map-row">
          <a class="map-btn naver" href="${links.naver}" target="_blank" rel="noopener">${T("map_naver")}</a>
          <a class="map-btn kakao" href="${links.kakao}" target="_blank" rel="noopener">${T("map_kakao")}</a>
        </div>
      </div>

      <div class="card">
        <h3><span class="ico">🔀</span>${T("card_alt")}</h3>
        <div class="alt-row">
          ${state.alts
            .map(
              (x) => `<button class="alt" data-id="${x.id}" type="button">
                <div class="art">${artOf(x)}</div>
                <div><b>${MF(x, "name")}</b><span>${x.kcal}kcal · ${T(x.spicy === 0 ? "alt_spicy_0" : x.spicy >= 2 ? "alt_spicy_2" : "alt_spicy_1")}</span></div>
                <em>${T("alt_see")}</em>
              </button>`
            )
            .join("")}
        </div>
      </div>

      <div class="share">
        <p>${T("share_prompt")}</p>
        <div class="btn-row">
          <button class="btn btn-primary" id="share-btn" type="button">${T("share_btn")}</button>
          <button class="btn btn-soft" id="copy-btn" type="button">${T("copy_btn")}</button>
        </div>
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-ghost" id="again-btn" type="button">${T("again_btn")}</button>
          <button class="btn btn-ghost" id="grid-btn" type="button">${T("grid_btn")}</button>
        </div>
      </div>
    `;
    $("#share-btn").addEventListener("click", shareResult);
    $("#copy-btn").addEventListener("click", () => copy(shareUrl(m)));
    $("#again-btn").addEventListener("click", () => start());
    $("#grid-btn").addEventListener("click", openGrid);
    $$("#result-content .alt").forEach((b) =>
      b.addEventListener("click", () => {
        const x = MENUS.find((y) => y.id === b.dataset.id);
        state.menu = x;
        history.replaceState(null, "", I18N.queryVars({ menu: x.id }));
        renderResult();
        window.scrollTo(0, 0);
      })
    );
  }

  /* ---------- grid ---------- */
  const FILTERS = [
    { k: "all", l: "f_all" },
    { k: "soup", l: "f_soup" },
    { k: "noodle", l: "f_noodle" },
    { k: "rice", l: "f_rice" },
    { k: "meat", l: "f_meat" },
    { k: "light", l: "f_light" },
  ];
  let curFilter = "all";

  function openGrid() {
    renderFilters();
    renderGrid();
    show("grid");
  }
  function renderFilters() {
    $("#filters").innerHTML = FILTERS.map(
      (f) => `<button class="fbtn ${f.k === curFilter ? "on" : ""}" data-k="${f.k}" type="button">${T(f.l)}</button>`
    ).join("");
    $$("#filters .fbtn").forEach((b) =>
      b.addEventListener("click", () => {
        curFilter = b.dataset.k;
        renderFilters();
        renderGrid();
      })
    );
  }
  function renderGrid() {
    const list = MENUS.filter((m) => curFilter === "all" || m.crave.includes(curFilter));
    $("#menu-grid").innerHTML = list
      .map(
        (m) => `<button class="menu-card" data-id="${m.id}" type="button">
          ${artOf(m)}
          <div class="cap"><b>${MF(m, "name")}</b><span>${m.kcal}kcal · ${m.emoji}</span></div>
        </button>`
      )
      .join("");
    $$("#menu-grid .menu-card").forEach((b) =>
      b.addEventListener("click", () => {
        state.menu = MENUS.find((x) => x.id === b.dataset.id);
        const others = MENUS.filter((x) => x.id !== state.menu.id).slice(0, 2);
        state.alts = others;
        history.replaceState(null, "", I18N.queryVars({ menu: state.menu.id }));
        renderResult();
        show("result");
        trackComplete("grid");
      })
    );
  }

  /* ---------- start / restore ---------- */
  function start() {
    state.idx = 0;
    state.answers = {};
    state.menu = null;
    history.replaceState(null, "", I18N.queryVars({ menu: null }));
    show("quiz");
    renderQuiz();
  }
  function restore() {
    const id = new URLSearchParams(location.search).get("menu");
    if (!id) return false;
    const m = MENUS.find((x) => x.id === id);
    if (!m) return false;
    state.menu = m;
    state.alts = MENUS.filter((x) => x.id !== id && x.kind === m.kind).slice(0, 2);
    if (state.alts.length < 2) state.alts = MENUS.filter((x) => x.id !== id).slice(0, 2);
    renderResult();
    show("result");
    trackComplete("link");
    return true;
  }

  function rerender() {
    renderHero();
    renderStrip();
    const s = currentScreen();
    if (s === "quiz") renderQuiz();
    else if (s === "result") renderResult();
    else if (s === "grid") {
      renderFilters();
      renderGrid();
    }
  }

  function boot() {
    I18N.init({ mount: "#lang-slot" });
    I18N.onChange(rerender);
    renderHero();
    renderStrip();
    $("#start-btn").addEventListener("click", start);
    $("#quiz-back").addEventListener("click", () => {
      if (state.idx > 0) {
        state.idx--;
        renderQuiz();
      }
    });
    $("#grid-back").addEventListener("click", () => {
      if (state.menu) show("result");
      else show("intro");
    });
    if (!restore()) show("intro");
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
