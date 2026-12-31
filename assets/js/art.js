/* Gráficos originales en SVG: etiqueta del vinilo, surcos y funda de cada álbum. */
(function () {
  "use strict";

  const pt = (cx, cy, r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [(cx + r * Math.cos(a)).toFixed(2), (cy + r * Math.sin(a)).toFixed(2)];
  };
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((360 / n) * i, i)).join("");
  const wedge = (cx, cy, r, a, b, fill) => {
    const p = pt(cx, cy, r, a), q = pt(cx, cy, r, b);
    return `<path d="M${cx} ${cy}L${p}A${r} ${r} 0 0 1 ${q}Z" fill="${fill}"/>`;
  };
  const star = (x, y, r, fill) =>
    `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${fill}"/>`;
  const gear = (cx, cy, r, teeth, fill, hole) => {
    const step = 360 / teeth;
    let d = "";
    for (let i = 0; i < teeth; i++) {
      const a = i * step;
      [[r * 0.84, -0.32], [r, -0.18], [r, 0.18], [r * 0.84, 0.32]].forEach(([rad, k], j) => {
        d += (i + j ? "L" : "M") + pt(cx, cy, rad, a + step * k);
      });
    }
    const h = hole * r;
    return `<path fill-rule="evenodd" fill="${fill}" d="${d}Z M${cx - h} ${cy}a${h} ${h} 0 1 0 ${2 * h} 0a${h} ${h} 0 1 0 ${-2 * h} 0Z"/>`;
  };
  const die = (x, y, s, n, rot, face, pip) => {
    const at = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]],
      4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
      6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * 0.16}" fill="${face}"/>` +
      at.map(([a, b]) => `<circle cx="${a * s * 0.26}" cy="${b * s * 0.26}" r="${s * 0.095}" fill="${pip}"/>`).join("") + "</g>";
  };

  /* Dibujo de la etiqueta en un lienzo de 200 x 200, sin el texto. */
  const labelArt = {
    "a-night-at-the-opera": (t) =>
      ring(16, (a) => { const p = pt(100, 100, 97, a - 11.25), q = pt(100, 100, 97, a + 11.25), c = pt(100, 100, 74, a);
        return `<path d="M${p}Q${c} ${q}" fill="none" stroke="${t.labelAlt}" stroke-width="2.4"/><circle cx="${pt(100, 100, 92, a - 11.25)[0]}" cy="${pt(100, 100, 92, a - 11.25)[1]}" r="2.6" fill="${t.labelAlt}"/>`; }) +
      `<circle cx="100" cy="100" r="76" fill="none" stroke="${t.labelAlt}" stroke-width="1.2"/>`,
    "news-of-the-world": (t) =>
      `<path d="M3 100A97 97 0 0 1 197 100Z" fill="${t.labelAlt}"/>` +
      `<g stroke="${t.labelInk}" stroke-width="1.6" opacity=".55">` +
      [158, 165, 172, 179].map((y, i) => `<path d="M${54 + i * 6} ${y}H94M106 ${y}H${146 - i * 6}"/>`).join("") + "</g>",
    "the-game": (t) =>
      `<path d="M3 112H197A97 97 0 0 1 3 112Z" fill="${t.labelAlt}"/><path d="M3 112H197" stroke="${t.labelInk}" stroke-width="2.5"/>` +
      die(76, 151, 34, 5, -14, t.labelInk, "#f3f5f8") + die(126, 153, 34, 6, 13, "#fff", t.labelInk) +
      `<g stroke="#fff" stroke-opacity=".5">` + [16, 24, 32, 40].map((y) => `<path d="M${100 - Math.sqrt(9409 - (100 - y) ** 2) + 6} ${y}H${100 + Math.sqrt(9409 - (100 - y) ** 2) - 6}"/>`).join("") + "</g>",
    "the-works": (t) =>
      gear(100, 100, 97, 28, t.labelAlt, 0.79) +
      `<circle cx="100" cy="100" r="72" fill="none" stroke="${t.labelAlt}" stroke-width="1.6"/>` +
      ring(8, (a) => `<circle cx="${pt(100, 100, 79.5, a)[0]}" cy="${pt(100, 100, 79.5, a)[1]}" r="2.3" fill="${t.label}"/>`),
    "a-kind-of-magic": (t) => {
      const c = [t.label, "#ffd23f", t.labelAlt, "#e5308c"];
      return ring(16, (a, i) => wedge(100, 100, 98, a, a + 22.5, c[i % 4])) +
        `<circle cx="100" cy="100" r="68" fill="#24106a"/>` + star(100, 44, 11, "#ffd23f") + star(56, 144, 7, t.labelAlt) + star(146, 142, 7, "#e5308c");
    },
    innuendo: (t) => {
      const balls = ["#8c2f55", "#2f6f8c", "#c98a1b", "#4f7d3a"];
      return `<circle cx="100" cy="100" r="92" fill="none" stroke="${t.labelAlt}" stroke-width="1.6"/><circle cx="100" cy="100" r="70" fill="none" stroke="${t.labelAlt}" stroke-width="1"/>` +
        ring(12, (a, i) => { const [x, y] = pt(100, 100, 81, a);
          return i % 2 ? `<circle cx="${x}" cy="${y}" r="6.4" fill="${balls[((i - 1) / 2) % 4]}"/>`
            : `<path transform="translate(${x} ${y}) rotate(${a})" d="M-9 0L0 -6L9 0L0 6Z" fill="${t.labelInk}"/>`; });
    }
  };

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  function label(album) {
    const t = album.theme, lines = album.labelLines;
    const longest = Math.max(...lines.map((l) => l.length));
    const wide = { Michroma: 0.92, "Luckiest Guy": 0.62, Limelight: 0.66, "IM Fell Double Pica": 0.5, "Saira Stencil One": 0.6, "Bodoni Moda": 0.54 }[t.font] || 0.6;
    const size = Math.min(34, (album.slug === "the-game" ? 142 : 124) / (longest * wide));
    const plate = album.slug === "news-of-the-world"
      ? `<rect x="3" y="${78 - size * 0.9}" width="194" height="${size * 2.35}" fill="${t.label}"/>`
      : "";
    /* El nombre queda por encima y por debajo del eje, para que el agujero no lo tape. */
    const above = lines.length > 1 ? 82 : 84;
    const text = lines.length > 1
      ? [`<text x="100" y="${above}">${esc(lines[0])}</text>`, `<text x="100" y="${118 + size * 0.62}">${esc(lines[1])}</text>`].join("")
      : `<text x="100" y="${above}">${esc(lines[0])}</text>`;
    return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><defs><clipPath id="lb-${album.slug}"><circle cx="100" cy="100" r="99"/></clipPath></defs>` +
      `<g clip-path="url(#lb-${album.slug})"><circle cx="100" cy="100" r="100" fill="${t.label}"/>${labelArt[album.slug](t)}${plate}` +
      `<g fill="${album.slug === "a-kind-of-magic" ? "#fff6dc" : t.labelInk}" text-anchor="middle" font-family="'${t.font}',serif" font-size="${size.toFixed(1)}">${text}</g>` +
      `<text x="100" y="${album.slug === "the-game" ? 57 : lines.length > 1 ? 118 + size * 0.62 + 15 : 130}" text-anchor="middle" fill="${album.slug === "a-kind-of-magic" ? "#ffd23f" : t.labelInk}" font-family="'Hanken Grotesk',sans-serif" font-weight="650" font-size="9.5">${album.year}</text></g>` +
      `<circle cx="100" cy="100" r="99" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2"/><circle cx="100" cy="100" r="6" fill="#0a0a0a"/><circle cx="100" cy="100" r="6" fill="none" stroke="#fff" stroke-opacity=".35"/></svg>`;
  }

  /* Surcos: una franja por canción, separadas como en un disco de verdad. Radio total = 100. */
  const OUT = 95, IN = 41;
  function grooves(count) {
    const w = (OUT - IN) / count;
    let s = "";
    for (let i = 0; i < count; i++) {
      const top = OUT - i * w;
      for (let r = top - 1.1; r > top - w + 0.7; r -= 0.92) {
        const o = (0.05 + 0.075 * Math.abs(Math.sin(r * 12.9898 + i * 4.1))).toFixed(3);
        s += `<circle r="${r.toFixed(2)}" stroke="#fff" stroke-opacity="${o}" stroke-width=".34"/>`;
      }
      if (i) s += `<circle r="${top.toFixed(2)}" stroke="#000" stroke-opacity=".75" stroke-width=".9"/>`;
    }
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false"><g fill="none"><circle r="97.4" stroke="#fff" stroke-opacity=".12" stroke-width=".5"/>${s}<circle r="39" stroke="#fff" stroke-opacity=".09" stroke-width=".5"/><circle class="band" r="0" stroke="var(--accent)"/></g></svg>`;
  }
  const bandRadius = (i, count) => ({ r: OUT - ((OUT - IN) / count) * (i + 0.5), w: (OUT - IN) / count - 0.9 });

  /* Dibujo de la funda, en 300 x 300. El tercio superior izquierdo queda libre para el nombre. */
  const sleeves = {
    "a-night-at-the-opera": (t) => {
      let folds = "";
      for (let i = 0; i < 15; i++) folds += `<path d="M${i * 20} 0Q${i * 20 + 8} 150 ${i * 20} 300H${i * 20 + 10}Q${i * 20 + 17} 150 ${i * 20 + 10} 0Z" fill="#000" opacity="${i % 2 ? 0.2 : 0.1}"/>`;
      let swag = "";
      for (let i = 0; i < 4; i++) swag += `<path d="M${i * 75} 108Q${i * 75 + 37} 176 ${i * 75 + 75} 108" fill="${t.label}" stroke="${t.trim}" stroke-width="3"/><path d="M${i * 75 + 8} 112Q${i * 75 + 37} 154 ${i * 75 + 67} 112" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="5"/>`;
      return `<rect width="300" height="300" fill="#7a1020"/>${folds}<ellipse cx="150" cy="300" rx="170" ry="96" fill="${t.light}" opacity=".32"/>${swag}` +
        [45, 97, 150, 203, 255].map((x) => `<path d="M${x - 11} 300a11 13 0 0 1 22 0Z" fill="${t.trim}"/>`).join("");
    },
    "news-of-the-world": (t) => {
      let cols = "";
      for (let c = 0; c < 4; c++) for (let r = 0; r < 26; r++) cols += `<rect x="${14 + c * 70}" y="${112 + r * 7.4}" width="${(r * 7 + c * 3) % 9 === 0 ? 34 : 60}" height="2.6" fill="${t.labelInk}" opacity=".5"/>`;
      return `<rect width="300" height="300" fill="${t.label}"/><rect width="300" height="100" fill="${t.labelAlt}"/>${cols}` +
        `<circle cx="214" cy="206" r="66" fill="${t.labelInk}"/><g fill="none" stroke="${t.accent}" stroke-width="3"><circle cx="214" cy="206" r="52"/><ellipse cx="214" cy="206" rx="22" ry="52"/><path d="M162 206H266M170 180H258M170 232H258"/></g>`;
    },
    "the-game": (t) =>
      `<rect width="300" height="300" fill="${t.label}"/>` +
      Array.from({ length: 60 }, (_, i) => `<path d="M0 ${i * 5 + 2}H300" stroke="${i % 3 ? "#fff" : "#000"}" stroke-opacity="${i % 3 ? 0.18 : 0.06}"/>`).join("") +
      `<path d="M300 78V300H78Z" fill="${t.labelAlt}"/>` + die(216, 192, 88, 5, -13, "#14161a", "#f3f5f8") + die(112, 244, 62, 6, 17, "#fff", "#14161a"),
    "the-works": (t) =>
      `<rect width="300" height="300" fill="${t.label}"/>` + ring(24, (a) => wedge(300, 300, 440, a, a + 7.5, "rgba(255,255,255,.05)")) +
      gear(206, 196, 92, 22, t.labelAlt, 0.4) + gear(76, 254, 58, 14, t.trim, 0.36) + gear(272, 86, 34, 10, "#ffd9b8", 0.34) +
      `<circle cx="206" cy="196" r="62" fill="none" stroke="${t.label}" stroke-width="3"/>`,
    "a-kind-of-magic": (t) => {
      const c = [t.label, "#ffd23f", t.labelAlt, "#e5308c"];
      let bits = "";
      for (let i = 0; i < 46; i++) { const x = (i * 97) % 300, y = 92 + ((i * 61) % 208); bits += `<rect x="${x}" y="${y}" width="${4 + (i % 4) * 2}" height="${4 + ((i * 3) % 4) * 2}" transform="rotate(${i * 37} ${x} ${y})" fill="${c[i % 4]}"/>`; }
      return `<rect width="300" height="300" fill="#24106a"/>` + bits + star(208, 198, 84, "#ffd23f") + star(208, 198, 46, t.label) + star(84, 242, 40, t.labelAlt) + star(266, 98, 26, "#e5308c");
    },
    innuendo: (t) => {
      let d = "";
      for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) if ((x + y) % 2 === 0) d += `<path d="M${x * 37.5} ${156 + y * 36}l18.75 -36l18.75 36l-18.75 36Z" fill="${(x + y * 3) % 4 === 0 ? t.labelAlt : t.labelInk}" opacity=".88"/>`;
      const balls = [["#8c2f55", 108, 118, 20], ["#c98a1b", 158, 84, 16], ["#2f6f8c", 212, 72, 22], ["#4f7d3a", 262, 104, 17]];
      return `<rect width="300" height="300" fill="${t.label}"/><g>${d}</g><path d="M96 150Q180 6 280 150" fill="none" stroke="${t.labelInk}" stroke-width="1.6" stroke-dasharray="3 6"/>` +
        balls.map(([f, x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><path d="M${x - r * 0.55} ${y - r * 0.35}a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.6} ${-r * 0.35}" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join("");
    }
  };
  const sleeve = (album) => `<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">${sleeves[album.slug](album.theme)}</svg>`;

  function applyTheme(el, album) {
    const t = album.theme;
    const vars = { "--room": t.room, "--room-deep": t.roomDeep, "--light": t.light, "--plinth": t.plinth, "--plinth-dark": t.plinthDark,
      "--trim": t.trim, "--accent": t.accent, "--label": t.label, "--label-ink": t.labelInk, "--label-alt": t.labelAlt,
      "--display": `"${t.font}", Georgia, serif`, "--display-scale": t.scale, "--display-tracking": t.tracking };
    Object.keys(vars).forEach((k) => el.style.setProperty(k, vars[k]));
  }

  window.Art = { label, grooves, bandRadius, sleeve, applyTheme };
})();
