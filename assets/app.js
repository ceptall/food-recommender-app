/* =========================================================
   오늘 뭐 먹지 — app
   ========================================================= */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const LETTERS = ["A", "B", "C", "D", "E"];

  const state = { idx: 0, answers: {}, menu: null, alts: [], locked: false };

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
      toast("링크를 복사했어요");
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        toast("링크를 복사했어요");
      } catch (err) {
        toast("복사가 안 돼요");
      }
      ta.remove();
    }
  }
  function shareUrl(m) {
    return location.origin + location.pathname + "?menu=" + m.id;
  }
  function shareText(m) {
    return `오늘의 메뉴는 「${m.name}」!\n${m.desc}\n\n칼로리 ${m.kcal}kcal · 사이드는 ${m.sides[0]}, 음료는 ${m.drink.split(" / ")[0]}`;
  }
  async function shareResult() {
    const m = state.menu;
    if (!m) return;
    const data = { title: "오늘 뭐 먹지?", text: shareText(m), url: shareUrl(m) };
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
        return `<div class="dish-mini"><div class="art">${artOf(m)}</div><b>${m.name}</b></div>`;
      })
      .join("");
  }

  /* ---------- quiz ---------- */
  function renderQuiz() {
    const q = QUESTIONS[state.idx];
    $("#quiz-progress").style.width = Math.round(((state.idx + 0.4) / QUESTIONS.length) * 100) + "%";
    $("#quiz-count").textContent = `${state.idx + 1} / ${QUESTIONS.length}`;
    $("#quiz-back").disabled = state.idx === 0;
    $("#quiz-card").innerHTML = `
      <div class="q-no">QUESTION ${String(state.idx + 1).padStart(2, "0")}</div>
      <h2 class="q-title">${q.q}</h2>
      <div class="opts">
        ${q.a
          .map(
            (op, i) => `<button class="opt" data-i="${i}" type="button">
              <span class="k">${op.e || LETTERS[i]}</span><span>${op.t}</span>
            </button>`
          )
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
    history.replaceState(null, "", "?menu=" + first.id);
    renderResult();
    show("result");
  }

  /* ---------- result ---------- */
  function mapLinks(m) {
    const q = encodeURIComponent(m.name + " 맛집");
    return {
      naver: `https://map.naver.com/p/search/${q}`,
      kakao: `https://map.kakao.com/?q=${q}`,
    };
  }

  function renderResult() {
    const m = state.menu;
    if (!m) return;
    const links = mapLinks(m);
    $("#result-art").innerHTML = artOf(m) + `<span class="dish-emoji">${m.emoji}</span>`;
    $("#result-content").innerHTML = `
      <div class="result-label" style="margin-top:18px">오늘의 메뉴</div>
      <h2 class="result-name">${m.name}</h2>
      <p class="result-tag">${m.desc}</p>
      <div class="meta-row">
        <span class="meta">🔥 ${m.kcal} kcal</span>
        <span class="meta">${m.spicy === 0 ? "🥛 순한맛" : m.spicy === 1 ? "🌶️ 살짝 매콤" : m.spicy === 2 ? "🌶️🌶️ 매콤" : "🌶️🌶️🌶️ 매운맛"}</span>
        <span class="meta">${"💰".repeat(m.price)} ${m.price === 1 ? "1만원 이하" : m.price === 2 ? "1~2만원" : "2만원 이상"}</span>
      </div>

      <div class="card">
        <h3><span class="ico">🍟</span>찰떡 사이드 & 음료</h3>
        <ul class="list">
          <li><span class="n">+</span><div><b>${m.sides[0]}</b></div></li>
          <li><span class="n">+</span><div><b>${m.sides[1]}</b></div></li>
          <li><span class="n">🥤</span><div><b>${m.drink}</b></div></li>
        </ul>
      </div>

      <div class="card">
        <h3><span class="ico">💡</span>이렇게 먹으면 더 맛있어요</h3>
        <p>${m.tip}</p>
      </div>

      <div class="card">
        <h3><span class="ico">📍</span>주변 맛집 찾기</h3>
        <p style="font-size:12.5px;color:var(--muted)">내 위치 기준으로 「${m.name}」 맛집을 바로 검색해요.</p>
        <div class="map-row">
          <a class="map-btn naver" href="${links.naver}" target="_blank" rel="noopener">🟢 네이버 지도</a>
          <a class="map-btn kakao" href="${links.kakao}" target="_blank" rel="noopener">🟡 카카오맵</a>
        </div>
      </div>

      <div class="card">
        <h3><span class="ico">🔀</span>이런 메뉴도 어때요?</h3>
        <div class="alt-row">
          ${state.alts
            .map(
              (x) => `<button class="alt" data-id="${x.id}" type="button">
                <div class="art">${artOf(x)}</div>
                <div><b>${x.name}</b><span>${x.kcal}kcal · ${x.spicy === 0 ? "순한맛" : x.spicy >= 2 ? "매콤" : "보통"}</span></div>
                <em>보기 →</em>
              </button>`
            )
            .join("")}
        </div>
      </div>

      <div class="share">
        <p>오늘의 메뉴를 친구에게 자랑해보세요</p>
        <div class="btn-row">
          <button class="btn btn-primary" id="share-btn" type="button">결과 공유하기</button>
          <button class="btn btn-soft" id="copy-btn" type="button">링크 복사</button>
        </div>
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-ghost" id="again-btn" type="button">다시 뽑기</button>
          <button class="btn btn-ghost" id="grid-btn" type="button">메뉴 전체 보기</button>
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
        history.replaceState(null, "", "?menu=" + x.id);
        renderResult();
        window.scrollTo(0, 0);
      })
    );
  }

  /* ---------- grid ---------- */
  const FILTERS = [
    { k: "all", l: "전체" },
    { k: "soup", l: "국물" },
    { k: "noodle", l: "면" },
    { k: "rice", l: "밥" },
    { k: "meat", l: "고기" },
    { k: "light", l: "가볍게" },
  ];
  let curFilter = "all";

  function openGrid() {
    renderFilters();
    renderGrid();
    show("grid");
  }
  function renderFilters() {
    $("#filters").innerHTML = FILTERS.map(
      (f) => `<button class="fbtn ${f.k === curFilter ? "on" : ""}" data-k="${f.k}" type="button">${f.l}</button>`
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
          <div class="cap"><b>${m.name}</b><span>${m.kcal}kcal · ${m.emoji}</span></div>
        </button>`
      )
      .join("");
    $$("#menu-grid .menu-card").forEach((b) =>
      b.addEventListener("click", () => {
        state.menu = MENUS.find((x) => x.id === b.dataset.id);
        const others = MENUS.filter((x) => x.id !== state.menu.id).slice(0, 2);
        state.alts = others;
        history.replaceState(null, "", "?menu=" + state.menu.id);
        renderResult();
        show("result");
      })
    );
  }

  /* ---------- start / restore ---------- */
  function start() {
    state.idx = 0;
    state.answers = {};
    state.menu = null;
    history.replaceState(null, "", location.pathname);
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
    return true;
  }

  function boot() {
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
