/* =========================================================
   오늘 뭐 먹지 — 음식 일러스트 시스템 (자체 제작 SVG)
   ========================================================= */
(function (global) {
  "use strict";
  let uid = 0;
  const nid = () => "f" + ++uid;

  function shade(hex, amt) {
    const h = hex.replace("#", "");
    const n =
      parseInt(
        h.length === 3
          ? h
              .split("")
              .map((c) => c + c)
              .join("")
          : h,
        16
      ) || 0;
    let r = (n >> 16) & 255,
      g = (n >> 8) & 255,
      b = n & 255;
    const f = (v) =>
      Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }

  function steam(x, y, len, color, op) {
    return `<path d="M${x} ${y}c-9-12 9-18 0-30s9-18 0-${len}" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none" opacity="${op || 0.5}"/>`;
  }

  function bowl(p) {
    return `
      <ellipse cx="150" cy="238" rx="96" ry="14" fill="${shade(p.bowl, -0.45)}" opacity=".10"/>
      <ellipse cx="150" cy="166" rx="106" ry="30" fill="${shade(p.bowl, -0.16)}"/>
      <ellipse cx="150" cy="164" rx="100" ry="26" fill="${p.liquid}"/>
      <path d="M44 164c2 58 46 96 106 96s104-38 106-96z" fill="${p.bowl}"/>
      <path d="M44 164c2 58 46 96 106 96s104-38 106-96z" fill="url(#sheen${p.id})" opacity=".55"/>
      <ellipse cx="150" cy="164" rx="100" ry="26" fill="none" stroke="${shade(p.bowl, 0.28)}" stroke-width="4" opacity=".85"/>`;
  }

  function plate(p) {
    return `
      <ellipse cx="150" cy="238" rx="100" ry="15" fill="${shade(p.bowl, -0.5)}" opacity=".10"/>
      <ellipse cx="150" cy="196" rx="112" ry="58" fill="${p.bowl}" stroke="${shade(p.bowl, -0.14)}" stroke-width="3"/>
      <ellipse cx="150" cy="193" rx="104" ry="52" fill="${shade(p.bowl, 0.35)}"/>
      <ellipse cx="150" cy="191" rx="88" ry="42" fill="${shade(p.bowl, 0.16)}"/>`;
  }

  function build(kind, p) {
    let g = "";
    switch (kind) {
      /* ---------------- 국물 ---------------- */
      case "soup":
        g = bowl(p);
        g += `<g>${steam(120, 108, 22, "#fff", 0.75)}${steam(152, 96, 26, "#fff", 0.6)}${steam(184, 110, 20, "#fff", 0.7)}</g>`;
        // 건더기
        g += `<g fill="${p.main}">
          <ellipse cx="120" cy="158" rx="20" ry="11" transform="rotate(-8 120 158)"/>
          <ellipse cx="158" cy="170" rx="22" ry="11" transform="rotate(6 158 170)"/>
          <ellipse cx="186" cy="154" rx="18" ry="10" transform="rotate(-12 186 154)"/>
        </g>`;
        g += `<g fill="${p.accent}"><ellipse cx="136" cy="146" rx="9" ry="6"/><ellipse cx="172" cy="150" rx="8" ry="5"/><circle cx="104" cy="168" r="6"/><circle cx="196" cy="166" r="5"/></g>`;
        g += `<g fill="${p.garnish}"><path d="M148 138c8-6 18-6 24 2-9 5-18 5-24-2z"/><path d="M112 176c8-5 17-5 22 2-8 4-16 4-22-2z"/></g>`;
        break;

      /* ---------------- 면 ---------------- */
      case "noodle":
        g = bowl(p);
        g += `<g>${steam(122, 104, 22, "#fff", 0.7)}${steam(174, 98, 24, "#fff", 0.55)}</g>`;
        // 면발
        const strands = `<path d="M78 158c16-13 30 6 46-4s28 8 44-2 26 6 42-2"/>
          <path d="M84 173c16-13 30 6 46-4s28 8 44-2 24 6 38-2"/>
          <path d="M96 146c14-11 26 4 40-4s26 6 40-2"/>`;
        g += `<g stroke="${shade(p.liquid, -0.28)}" stroke-width="10" stroke-linecap="round" fill="none" opacity=".55">${strands}</g>`;
        g += `<g stroke="${p.main}" stroke-width="6" stroke-linecap="round" fill="none">${strands}</g>`;
        g += `<g fill="${p.accent}"><ellipse cx="120" cy="150" rx="16" ry="9" transform="rotate(-10 120 150)"/><ellipse cx="176" cy="160" rx="17" ry="9" transform="rotate(10 176 160)"/></g>`;
        g += `<g fill="${p.garnish}"><circle cx="150" cy="140" r="7"/><path d="M204 148c9-5 18-4 22 3-8 4-16 4-22-3z"/></g>`;
        g += `<g><ellipse cx="118" cy="168" rx="17" ry="12" fill="#fffdf4"/><circle cx="118" cy="168" r="6.5" fill="#f2b53f"/></g>`;
        break;

      /* ---------------- 밥 ---------------- */
      case "rice":
        g = bowl(p);
        g += `<ellipse cx="150" cy="160" rx="88" ry="30" fill="${p.liquid}"/>`;
        g += `<g fill="${p.main}">
          <ellipse cx="118" cy="150" rx="19" ry="11" transform="rotate(-12 118 150)"/>
          <ellipse cx="160" cy="158" rx="20" ry="11" transform="rotate(8 160 158)"/>
          <ellipse cx="192" cy="148" rx="16" ry="10" transform="rotate(-6 192 148)"/>
          <ellipse cx="142" cy="170" rx="16" ry="9"/>
        </g>`;
        g += `<g fill="${p.accent}"><circle cx="106" cy="164" r="6"/><circle cx="176" cy="172" r="6"/><circle cx="132" cy="140" r="5"/><circle cx="198" cy="162" r="5"/></g>`;
        g += `<g fill="${p.garnish}"><path d="M150 138c10-8 22-8 28 0-10 7-21 7-28 0z"/><path d="M96 148c9-6 18-5 23 2-8 4-17 4-23-2z"/></g>`;
        g += `<circle cx="164" cy="142" r="11" fill="${shade(p.accent, 0.55)}"/><circle cx="164" cy="142" r="5" fill="${shade(p.accent, -0.1)}" opacity=".7"/>`;
        break;

      /* ---------------- 떡볶이 ---------------- */
      case "tteok":
        g = bowl(p);
        g += `<g>${steam(126, 106, 20, "#fff", 0.7)}${steam(176, 100, 22, "#fff", 0.55)}</g>`;
        g += `<ellipse cx="150" cy="163" rx="92" ry="22" fill="${p.liquid}"/>`;
        g += `<g fill="${p.main}">
          <rect x="96" y="146" width="34" height="15" rx="7.5" transform="rotate(-14 113 153)"/>
          <rect x="132" y="158" width="36" height="15" rx="7.5" transform="rotate(6 150 165)"/>
          <rect x="172" y="144" width="34" height="15" rx="7.5" transform="rotate(-8 189 151)"/>
          <rect x="112" y="170" width="32" height="14" rx="7" transform="rotate(10 128 177)"/>
          <rect x="160" y="172" width="32" height="14" rx="7" transform="rotate(-6 176 179)"/>
        </g>`;
        g += `<g fill="${p.accent}"><path d="M186 150c12-4 22 2 24 12-12 3-21-3-24-12z"/><path d="M100 164c11-4 20 1 22 10-11 3-19-2-22-10z"/></g>`;
        g += `<g fill="${p.garnish}"><circle cx="146" cy="146" r="4"/><circle cx="128" cy="162" r="3.5"/><circle cx="172" cy="164" r="3.5"/></g>`;
        break;

      /* ---------------- 치킨 ---------------- */
      case "fried": {
        g = plate(p);
        const blobs = [
          [112, 176, 34, 26, -12],
          [158, 166, 36, 28, 8],
          [196, 182, 30, 24, -6],
          [134, 200, 32, 24, 14],
          [176, 202, 28, 22, -14],
        ];
        g += `<g>${blobs
          .map(
            ([x, y, rx, ry, rot]) =>
              `<g transform="rotate(${rot} ${x} ${y})">
                <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${p.main}"/>
                <ellipse cx="${x - rx * 0.18}" cy="${y - ry * 0.22}" rx="${rx * 0.62}" ry="${ry * 0.5}" fill="${shade(p.main, 0.22)}"/>
                <ellipse cx="${x + rx * 0.2}" cy="${y + ry * 0.3}" rx="${rx * 0.4}" ry="${ry * 0.34}" fill="${shade(p.main, -0.12)}" opacity=".7"/>
              </g>`
          )
          .join("")}</g>`;
        if (p.sauce)
          g += `<g stroke="${p.sauce}" stroke-width="9" stroke-linecap="round" fill="none" opacity=".9">
            <path d="M108 170c12-8 22 2 34-4s22 2 34-4"/>
            <path d="M126 192c10-6 20 0 30-4s18 0 24-4"/>
          </g>`;
        g += `<g fill="${p.garnish}"><circle cx="120" cy="160" r="3"/><circle cx="170" cy="152" r="3"/><circle cx="196" cy="176" r="3"/><circle cx="146" cy="190" r="3"/></g>`;
        g += `<g fill="${p.accent}"><path d="M126 210c10-6 20-4 24 4-9 4-19 4-24-4z"/></g>`;
        break;
      }

      /* ---------------- 초밥 ---------------- */
      case "sushi": {
        g = plate(p);
        const rows = [
          [96, 178, -0.1, 0],
          [136, 168, 0, 1],
          [176, 180, 0.08, 2],
          [120, 200, 0.04, 1],
          [162, 206, -0.06, 0],
        ];
        g += rows
          .map(([x, y, rot, vi]) => {
            const topping = vi === 0 ? p.main : vi === 1 ? p.accent : p.main2 || p.accent;
            return `<g transform="rotate(${rot * 60} ${x} ${y})">
              <rect x="${x - 26}" y="${y - 6}" width="52" height="26" rx="11" fill="#fffdf8"/>
              <rect x="${x - 27}" y="${y - 14}" width="54" height="20" rx="9" fill="${topping}"/>
              <path d="M${x - 24} ${y - 8}h48" stroke="${shade(topping, 0.4)}" stroke-width="3" opacity=".7"/>
            </g>`;
          })
          .join("");
        g += `<g fill="${p.garnish}"><path d="M204 196c10-6 20-4 24 4-9 4-19 4-24-4z"/><circle cx="90" cy="204" r="4"/></g>`;
        break;
      }

      /* ---------------- 파스타 ---------------- */
      case "pasta": {
        g = plate(p);
        g += `<path d="M150 150c-26 0-44 16-44 34s20 30 46 30 44-12 44-30-20-34-46-34z" fill="${p.main}"/>`;
        g += `<g stroke="${shade(p.main, 0.3)}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".9">
          <path d="M112 176c10-12 24-4 36-10s22 6 34 0 16 4 20 10"/>
          <path d="M114 190c12-10 24 0 36-6s22 4 32-2"/>
          <path d="M126 164c10-8 22 0 32-6s20 2 28-2"/>
        </g>`;
        g += `<g fill="${p.accent}"><circle cx="126" cy="170" r="10"/><circle cx="176" cy="188" r="9"/><circle cx="158" cy="160" r="8"/></g>`;
        g += `<g fill="${p.garnish}"><path d="M150 142c10-8 22-6 26 3-10 6-21 5-26-3z"/><path d="M112 194c9-6 18-5 22 3-8 4-17 3-22-3z"/></g>`;
        g += `<g fill="#fff" opacity=".5"><circle cx="140" cy="182" r="3"/><circle cx="168" cy="174" r="2.5"/><circle cx="152" cy="196" r="2"/></g>`;
        break;
      }

      /* ---------------- 돈카츠 ---------------- */
      case "katsu": {
        g = plate(p);
        g += `<g fill="${p.main2 || "#8bbf6b"}"><ellipse cx="112" cy="200" rx="34" ry="16" transform="rotate(-8 112 200)"/><ellipse cx="196" cy="206" rx="30" ry="14" transform="rotate(6 196 206)"/></g>`;
        g += `<g>${[0, 1, 2, 3]
          .map(
            (i) => `<g transform="rotate(-14 ${128 + i * 22} ${176 + i * 2})">
              <rect x="${100 + i * 22}" y="${158 + i * 3}" width="26" height="46" rx="10" fill="${p.main}"/>
              <rect x="${104 + i * 22}" y="${164 + i * 3}" width="18" height="34" rx="7" fill="${shade(p.main, 0.28)}"/>
            </g>`
          )
          .join("")}</g>`;
        g += `<path d="M150 214c14 0 24 4 24 9s-10 8-24 8-24-3-24-8 10-9 24-9z" fill="${p.accent}" opacity=".85"/>`;
        g += `<g fill="${p.garnish}"><path d="M96 176c8-6 17-5 21 2-8 4-16 3-21-2z"/></g>`;
        break;
      }

      /* ---------------- 고기 ---------------- */
      case "meat": {
        g = `
          <ellipse cx="150" cy="240" rx="112" ry="18" fill="#000" opacity=".1"/>
          <rect x="44" y="150" width="212" height="86" rx="30" fill="${p.bowl}"/>
          <rect x="54" y="158" width="192" height="70" rx="24" fill="${shade(p.bowl, -0.22)}"/>`;
        g += `<g stroke="${shade(p.bowl, -0.4)}" stroke-width="6" opacity=".55">
          <path d="M62 176h176"/><path d="M62 198h176"/><path d="M62 220h176"/></g>`;
        g += `<ellipse cx="150" cy="200" rx="74" ry="20" fill="${p.garnish}" opacity=".55"/>`;
        g += `<g>${[0, 1, 2]
          .map(
            (i) => `<g transform="rotate(${-16 + i * 14} ${96 + i * 45} ${180 + i * 4})">
              <rect x="${58 + i * 48}" y="${162 + i * 4}" width="74" height="22" rx="7" fill="${p.main}"/>
              <path d="M${64 + i * 48} ${168 + i * 4}h62" stroke="${shade(p.main, 0.55)}" stroke-width="4" opacity=".95"/>
              <path d="M${64 + i * 48} ${176 + i * 4}h62" stroke="${shade(p.main, 0.4)}" stroke-width="3.5" opacity=".9"/>
              <path d="M${64 + i * 48} ${183 + i * 4}h62" stroke="${shade(p.main, -0.3)}" stroke-width="2.5" opacity=".5"/>
            </g>`
          )
          .join("")}</g>`;
        g += `<g fill="${p.accent}"><circle cx="88" cy="222" r="7"/><circle cx="206" cy="168" r="6"/></g>`;
        g += `<g fill="${p.garnish}"><path d="M96 150c12-8 24-6 30 4-12 6-24 4-30-4z"/><path d="M190 226c10-6 20-4 24 4-9 4-19 2-24-4z"/></g>`;
        break;
      }

      /* ---------------- 피자 ---------------- */
      case "pizza": {
        g = `
          <ellipse cx="150" cy="242" rx="92" ry="13" fill="#000" opacity=".08"/>
          <circle cx="150" cy="180" r="96" fill="${p.bowl}"/>
          <circle cx="150" cy="180" r="82" fill="${p.accent}"/>`;
        g += `<g fill="${p.main}">
          <circle cx="118" cy="152" r="13"/><circle cx="176" cy="146" r="12"/><circle cx="196" cy="188" r="13"/>
          <circle cx="146" cy="200" r="12"/><circle cx="108" cy="196" r="11"/><circle cx="162" cy="170" r="10"/>
        </g>`;
        g += `<g fill="${p.garnish}"><path d="M132 176c10-7 21-6 26 3-10 5-21 4-26-3z"/><path d="M180 214c9-6 19-4 23 4-9 3-18 2-23-4z"/></g>`;
        g += `<g stroke="${shade(p.bowl, 0.3)}" stroke-width="3" opacity=".5"><path d="M150 84v192" stroke-dasharray="6 10"/><path d="M62 180h176" stroke-dasharray="6 10"/></g>`;
        break;
      }

      /* ---------------- 버거 ---------------- */
      case "burger": {
        g = `
          <ellipse cx="150" cy="246" rx="86" ry="13" fill="#000" opacity=".08"/>
          <path d="M84 236c0-12 30-20 66-20s66 8 66 20-30 16-66 16-66-4-66-16z" fill="${p.bowl}"/>
          <rect x="88" y="206" width="124" height="22" rx="11" fill="${p.accent}"/>
          <path d="M86 200c8-8 16 6 24-2s16 6 24-2 16 6 24-2 16 6 24-2 16 6 14 8l-4 10H90z" fill="${p.garnish}"/>
          <rect x="92" y="186" width="116" height="20" rx="10" fill="${p.main}"/>
          <path d="M92 186l24 10 24-10 24 10 24-10 20 10v-8H92z" fill="${shade(p.main, 0.35)}" opacity=".8"/>
          <path d="M88 186c-4-12 4-20 12-24h100c8 4 16 12 12 24-20-6-40-8-62-8s-42 2-62 8z" fill="${p.bowl}"/>
          <g fill="#fff" opacity=".85"><circle cx="122" cy="158" r="2.6"/><circle cx="146" cy="152" r="2.6"/><circle cx="170" cy="156" r="2.6"/><circle cx="188" cy="164" r="2.4"/><circle cx="112" cy="170" r="2.4"/></g>`;
        break;
      }

      default:
        g = plate(p);
    }
    return g;
  }

  function foodArt(kind, p, crop) {
    p = Object.assign(
      {
        bg1: "#ffeacb",
        bg2: "#fff7e8",
        bg3: "#ffd9ae",
        bowl: "#e9e2d6",
        liquid: "#f6e3c8",
        main: "#c9803f",
        accent: "#e2603f",
        garnish: "#7fa858",
        main2: null,
        sauce: null,
      },
      p
    );
    const id = nid();
    p.id = id;
    return `<svg viewBox="${crop ? "24 54 252 252" : "0 12 300 288"}" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
<defs>
  <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${p.bg1}"/><stop offset=".55" stop-color="${p.bg2}"/><stop offset="1" stop-color="${p.bg3}"/>
  </linearGradient>
  <linearGradient id="sheen${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".06"/>
  </linearGradient>
  <radialGradient id="glow${id}" cx=".5" cy=".4" r=".62">
    <stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="300" height="300" fill="url(#bg${id})"/>
<circle cx="150" cy="146" r="118" fill="url(#glow${id})"/>
<circle cx="252" cy="58" r="46" fill="#fff" opacity=".3"/>
<circle cx="46" cy="250" r="54" fill="#fff" opacity=".22"/>
${build(kind, p)}
</svg>`;
  }

  global.FoodArt = { foodArt, shade };
})(window);
