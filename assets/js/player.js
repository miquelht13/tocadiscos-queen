/* Página de álbum: dibuja el tocadiscos y lo conecta con la fuente de audio. */
(function () {
  "use strict";

  const ROOT = new URL("../../", document.currentScript.src).href;
  const album = window.ALBUMS.find((a) => a.slug === document.body.dataset.album);
  const app = document.getElementById("app");
  const isYT = album.source !== "local";
  const count = album.tracks.length;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const PLAY = "M7 4.5v15l12.5-7.5z", PAUSE = "M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z";

  Art.applyTheme(document.documentElement, album);
  document.body.classList.add(isYT ? "has-screen" : "no-screen");

  /* Geometría del brazo, en las unidades del dibujo (100 x 86). */
  const C = { x: 43, y: 43 }, R = 40, PIVOT = { x: 89, y: 13 }, ARM = 57;
  const dist = Math.hypot(C.x - PIVOT.x, C.y - PIVOT.y);
  const toCentre = (Math.atan2(C.y - PIVOT.y, C.x - PIVOT.x) * 180) / Math.PI;
  const angleAt = (r) => toCentre - (Math.acos((dist * dist + ARM * ARM - r * r) / (2 * dist * ARM)) * 180) / Math.PI - 90;
  const REST = 1.5, START = angleAt(R * 0.95), END = angleAt(R * 0.41);

  const armShape = (cls) => `<g class="${cls}">
      <rect x="86.4" y="1.6" width="5.2" height="6.4" rx="1.3" class="weight"/><path d="M89 7V${PIVOT.y + ARM - 9}" class="tube"/>
      <path d="M89 ${PIVOT.y + ARM - 10}l-.2 3.4" class="tube"/><path d="M87 ${PIVOT.y + ARM - 7.6}h3.6l.5 5.4l-1.4 3.2h-2l-1.2-3.2z" class="shell"/>
    </g>`;

  app.innerHTML = `
    <header class="top">
      <a class="back" href="../">${icon("M14.5 5.5 8 12l6.5 6.5")}<span>Los seis discos</span></a>
      <p class="top-name">${esc(album.title)}</p>
    </header>
    <section class="deck" aria-label="Tocadiscos">
      <div class="stage">
        <span class="platter"></span>
        <button class="record" type="button" aria-label="Reproducir ${esc(album.title)}">
          <span class="disc"><span class="grooves">${Art.grooves(count)}</span><span class="label">${Art.label(album)}</span></span>
          <span class="shine"></span>
        </button>
        <span class="spindle"></span>
        <svg class="arm" viewBox="0 0 100 86" aria-hidden="true" focusable="false">
          ${armShape("arm-part arm-shadow")}
          <circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="7.2" class="base"/><circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="5" class="base-top"/>
          ${armShape("arm-part arm-body")}
          <circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="2.5" class="cap"/>
        </svg>
        <span class="lamp"></span>
        <p class="invite" hidden></p>
      </div>
    </section>
    <section class="now" aria-label="Canción actual">
      ${isYT ? '<div class="screen"><div class="screen-in"><div id="yt"></div></div></div>' : ""}
      <div class="title-box">
        <p class="count"></p>
        <h1 class="song" aria-live="polite"></h1>
        <p class="meta">${esc(album.title)}, ${album.year}</p>
      </div>
    </section>
    <section class="controls" aria-label="Controles">
      <div class="buttons">
        <button type="button" class="b-prev" aria-label="Canción anterior">${icon("M6 5h2.6v14H6zM19 5v14L9.4 12z")}</button>
        <button type="button" class="b-play" aria-label="Reproducir">${icon(PLAY)}</button>
        <button type="button" class="b-next" aria-label="Canción siguiente">${icon("M15.4 5H18v14h-2.6zM5 5l9.6 7L5 19z")}</button>
      </div>
      <div class="seek">
        <input type="range" min="0" max="1000" value="0" step="1" aria-label="Posición en la canción" disabled>
        <div class="times"><span class="t-now">0:00</span><span class="t-all">0:00</span></div>
      </div>
    </section>
    <p class="notice" role="status" hidden></p>
    <section class="list" aria-label="Canciones">
      <h2>Canciones</h2>
      <ol>${album.tracks.map((t, i) => `<li><button type="button" data-i="${i}"><span class="n">${i + 1}</span><span class="t">${esc(t.title)}</span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></button></li>`).join("")}</ol>
    </section>`;

  const $ = (s) => app.querySelector(s);
  const el = { record: $(".record"), disc: $(".disc"), arm: $(".arm"), invite: $(".invite"), song: $(".song"), count: $(".count"), play: $(".b-play"),
    range: $(".seek input"), now: $(".t-now"), all: $(".t-all"), notice: $(".notice"), band: $(".band"), items: [...app.querySelectorAll(".list button")] };

  let status = "loading", index = 0, dragging = false, asked = false;

  /* ---------- Giro del plato: coge velocidad y se frena como un motor real ---------- */

  const FULL = 200; /* grados por segundo a 33 1/3 rpm */
  let angle = 0, speed = 0, last = 0, raf = 0;
  const spin = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const goal = status === "playing" && !calm.matches ? FULL : 0;
    speed += (goal - speed) * (1 - Math.exp(-dt / (goal ? 0.38 : 0.62)));
    if (!goal && speed < 1.2) speed = 0;
    angle = (angle + speed * dt) % 360;
    el.disc.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    raf = speed || goal ? requestAnimationFrame(spin) : 0;
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(spin); } };

  /* ---------- Brazo ---------- */

  let armAt = null, armTimer = 0;
  function moveArm(deg, down) {
    const jump = armAt === null || Math.abs(deg - armAt) > 1;
    el.arm.style.setProperty("--a", deg.toFixed(2) + "deg");
    el.arm.classList.toggle("slow", jump);
    armAt = deg;
    if (!down) { clearTimeout(armTimer); armTimer = 0; el.arm.classList.remove("down"); return; }
    if (jump) { el.arm.classList.remove("down"); clearTimeout(armTimer); armTimer = setTimeout(() => { armTimer = 0; el.arm.classList.add("down"); }, calm.matches ? 0 : 850); }
    else if (!armTimer) el.arm.classList.add("down");
  }
  function updateArm() {
    if (status === "ended" || status === "error" || (!started && status !== "playing")) return moveArm(REST, false);
    const { current, duration } = source.time();
    const part = (Math.max(0, index === null ? 0 : index) + (duration ? Math.min(1, current / duration) : 0)) / count;
    moveArm(START + (END - START) * part, status === "playing" || status === "buffering");
  }

  /* ---------- Pantalla ---------- */

  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function fitTitle() {
    const box = el.song, wide = window.matchMedia("(min-width: 760px)" + (isYT ? " and (min-height: 521px)" : "")).matches;
    const scale = album.theme.scale;
    let size = (wide ? 46 : isYT ? 25 : 32) * scale;
    const max = wide ? 150 : isYT ? 138 : 78;
    box.style.fontSize = size + "px";
    while (size > 12 && (box.scrollHeight > max || box.scrollWidth > box.clientWidth + 1)) { size -= 1; box.style.fontSize = size + "px"; }
  }

  function showTrack({ index: i, title }) {
    index = i;
    el.song.textContent = title;
    el.count.textContent = i === null ? "Vídeo extra de la lista" : `Pista ${i + 1} de ${count}`;
    document.title = `${title} · ${album.title}`;
    el.items.forEach((b, k) => { const on = k === i; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    const b = i === null ? null : Art.bandRadius(i, count);
    el.band.setAttribute("r", b ? b.r : 0); el.band.setAttribute("stroke-width", b ? b.w : 0);
    fitTitle(); tick();
  }

  let started = false;
  const INVITE = { blocked: "Toca el vinilo para empezar", ended: "Fin del disco. Toca para repetir" };
  function showStatus(s) {
    status = s;
    if (s === "playing") { started = true; asked = false; }
    if (s === "ended" || s === "error") started = false;
    /* Bloqueado a mitad de disco (por ejemplo, al volver a la página): es una pausa normal. */
    const busy = s === "playing" || s === "buffering";
    const text = asked && s === "loading" ? "Preparando el disco" : INVITE[s] || "";
    document.body.dataset.status = s;
    el.invite.textContent = text; el.invite.hidden = !text;
    el.play.innerHTML = icon(busy ? PAUSE : PLAY);
    const action = busy ? "Pausar" : s === "ended" ? "Repetir el álbum" : "Reproducir";
    el.play.setAttribute("aria-label", action);
    el.record.setAttribute("aria-label", busy ? "Pausar" : `${action === "Repetir el álbum" ? "Repetir" : "Reproducir"} ${album.title}`);
    if ("mediaSession" in navigator && !isYT) navigator.mediaSession.playbackState = busy ? "playing" : "paused";
    wake(); tick();
  }

  let noticeTimer = 0;
  function showNotice(text, kind) {
    clearTimeout(noticeTimer);
    el.notice.textContent = text; el.notice.hidden = !text; el.notice.dataset.kind = kind || "";
    if (text && kind === "info") noticeTimer = setTimeout(() => { el.notice.hidden = true; }, 9000);
  }

  function tick() {
    const { current, duration } = source.time();
    el.range.disabled = !duration;
    if (!dragging) {
      el.range.value = duration ? Math.round((current / duration) * 1000) : 0;
      el.now.textContent = mmss(current);
    }
    el.all.textContent = mmss(duration);
    el.range.style.setProperty("--p", el.range.value / 10 + "%");
    el.range.setAttribute("aria-valuetext", `${mmss(current)} de ${mmss(duration)}`);
    updateArm();
  }

  /* ---------- Fuente ---------- */

  const events = { onStatus: showStatus, onTrack: showTrack, onNotice: showNotice,
    onUnavailable: (i) => { if (el.items[i]) { el.items[i].classList.add("gone"); el.items[i].title = "No disponible"; } } };
  const source = isYT ? new Sources.YouTubeSource(album, "yt", events) : new Sources.LocalSource(album, ROOT, events);

  const toggle = () => {
    if (status === "playing" || status === "buffering") return source.pause();
    if (status === "loading") { asked = true; showStatus("loading"); }
    source.play();
  };
  el.record.addEventListener("click", toggle);
  el.play.addEventListener("click", toggle);
  $(".b-prev").addEventListener("click", () => source.prev());
  $(".b-next").addEventListener("click", () => source.next());
  el.items.forEach((b, i) => b.addEventListener("click", () => source.playTrack(i)));
  el.range.addEventListener("input", () => {
    dragging = true;
    const { duration } = source.time();
    el.now.textContent = mmss((el.range.value / 1000) * duration);
    el.range.style.setProperty("--p", el.range.value / 10 + "%");
  });
  el.range.addEventListener("change", () => { const { duration } = source.time(); if (duration) source.seek((el.range.value / 1000) * duration); dragging = false; });
  document.addEventListener("keydown", (e) => {
    if (e.code !== "Space" || e.target.closest("button, a, input")) return;
    e.preventDefault(); toggle();
  });
  window.addEventListener("resize", fitTitle);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);

  showTrack({ index: 0, title: album.tracks[0].title });
  document.title = `${album.title} · Tocadiscos`;
  setInterval(tick, 300);
  source.init();
})();
