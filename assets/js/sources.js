/*
  FUENTES DE AUDIO. Las dos tienen la misma interfaz:

    init()        prepara el audio e intenta empezar solo
    play() pause() next() prev() playTrack(i) restart() seek(segundos)
    time()        devuelve { current, duration }

  y avisan con los mismos eventos:

    onStatus(estado)            "loading" | "blocked" | "playing" | "buffering" | "paused" | "ended" | "error"
    onTrack({ index, title })   canción que suena de verdad (index es null si no está en la lista del álbum)
    onNotice(texto, tipo)       aviso para mostrar; con texto vacío se borra
    onUnavailable(index)        canción que no se puede reproducir
*/
(function () {
  "use strict";

  const PLACEHOLDER = "PEGAR_PLAYLIST_ID";

  /* ---------- Relacionar el título de un vídeo con una canción ---------- */

  const clean = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘`´]/g, "'").replace(/['".,!?…]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9()[\]|\-–: ]/g, " ").replace(/\s+/g, " ").trim();
  const bare = (s) => clean(s).replace(/[([].*?[)\]]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
  const flat = (s) => clean(s).replace(/[^a-z0-9]+/g, " ").trim();

  function matchTrack(videoTitle, tracks) {
    const parts = clean(videoTitle).split(/\s[-–|:]\s|\|/).map((p) => p.trim()).filter((p) => p && flat(p) !== "queen");
    const names = tracks.map((t, i) => ({ i, name: bare(t.title), full: flat(t.title) }));
    for (const part of parts) {
      const p = bare(part), f = flat(part);
      const exact = names.find((n) => n.full === f) || names.find((n) => n.name === p);
      if (exact) return exact.i;
    }
    /* Si no hay coincidencia exacta, vale el nombre más largo por el que empiece una parte del título. */
    let best = null;
    for (const part of parts) {
      const p = bare(part).replace(/^queen /, "") + " ";
      for (const n of names) if (p.startsWith(n.name + " ") && (!best || n.name.length > best.name.length)) best = n;
    }
    return best ? best.i : null;
  }

  /* Directos, karaokes y similares: solo se usan si no hay otra versión de la canción. */
  function isAlternate(videoTitle, track) {
    const rest = (" " + flat(videoTitle) + " ").replace(" " + bare(track.title) + " ", " ");
    return /\b(live|en directo|montreal|wembley|hammersmith|odeon|milton keynes|budapest|hyde park|rainbow|earls court|karaoke|instrumental|acoustic|rehearsal|demo|making of|behind the|documentary|trailer|interview|teaser)\b/.test(rest);
  }

  /* ---------- YouTube ---------- */

  let apiPromise = null;
  function loadApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (!apiPromise) {
      apiPromise = new Promise((resolve, reject) => {
        const before = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => { if (before) before(); resolve(); };
        const s = document.createElement("script");
        s.src = "https://www.youtube.com/iframe_api";
        s.onerror = () => reject(new Error("api"));
        document.head.appendChild(s);
      });
    }
    return apiPromise;
  }

  class YouTubeSource {
    constructor(album, mount, events) {
      this.album = album; this.mount = mount; this.ev = events;
      this.tracks = album.tracks;
      this.ids = [];          /* vídeo de cada posición de la lista */
      this.trackAt = {};      /* posición -> canción comprobada por su título */
      this.dead = new Set();  /* posiciones que no se pueden reproducir */
      this.alt = {};          /* canción -> posición de una versión alternativa */
      this.lost = new Set();  /* canciones que no están o no se pueden reproducir */
      this.pos = 0; this.index = 0; this.target = 0;
      this.ready = false; this.hasPlayed = false; this.over = false;
    }

    async init() {
      this.ev.onStatus("loading");
      const fixed = this.tracks.every((t) => t.youtubeId);
      if (!fixed && (!this.album.playlistId || this.album.playlistId === PLACEHOLDER)) {
        return this.fail("Falta la lista de YouTube de este álbum. Pon su ID en «playlistId», dentro de assets/js/albums.js.");
      }
      if (location.protocol === "file:") {
        return this.fail("YouTube no funciona al abrir el archivo desde el disco. Ábrelo desde GitHub Pages o con un servidor local.");
      }
      try { await loadApi(); } catch (e) {
        return this.fail("No se puede conectar con YouTube. Revisa la conexión o el bloqueador de anuncios y recarga la página.");
      }
      this.player = new YT.Player(this.mount, {
        width: "100%", height: "100%",
        playerVars: { playsinline: 1, rel: 0, controls: 1, fs: 1, hl: "es", origin: location.origin, widget_referrer: location.href },
        events: {
          onReady: () => this.onReady(fixed),
          onStateChange: (e) => this.onState(e.data),
          onError: (e) => this.onError(e.data),
          onAutoplayBlocked: () => this.onBlocked()
        }
      });
    }

    onReady(fixed) {
      const frame = this.player.getIframe && this.player.getIframe();
      if (frame) {
        frame.title = "Vídeo de YouTube: " + this.album.title;
        frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      }
      if (fixed) return this.begin([]);
      this.player.cuePlaylist({ listType: "playlist", list: this.album.playlistId, index: 0, startSeconds: 0 });
      const started = Date.now();
      this.listTimer = setInterval(() => {
        const list = this.player.getPlaylist && this.player.getPlaylist();
        if (list && list.length) { clearInterval(this.listTimer); this.begin(list); }
        else if (Date.now() - started > (this.listError ? 6000 : 15000)) {
          clearInterval(this.listTimer);
          this.fail("YouTube no ha cargado la lista" + (this.listError ? " (error " + this.listError + ")" : "") + ". Puede ser privada, haberse borrado o tener mal el ID en albums.js.");
        }
      }, 200);
    }

    async begin(list) {
      const own = this.tracks.map((t) => t.youtubeId || null);
      this.ids = Array.from({ length: Math.max(list.length, own.length) }, (_, i) => own[i] || list[i] || null);
      this.ids.forEach((id, i) => { if (own[i]) this.trackAt[i] = i; if (!id) this.dead.add(i); });
      this.long = list.length > own.length;
      if (list.length) await this.readTitles();
      this.ready = true;
      this.goTrack(this.firstTarget || 0);
    }

    /* Pide los títulos antes de empezar, para no buscar a ciegas. Si YouTube no los da, se comprueban al sonar. */
    async readTitles() {
      const limit = Date.now() + 3000;
      const read = async (pos) => {
        const stop = new AbortController(), timer = setTimeout(() => stop.abort(), Math.max(0, limit - Date.now()));
        try {
          const page = "https://www.youtube.com/watch?v=" + this.ids[pos];
          const res = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(page), { signal: stop.signal });
          if (res.ok) this.learn(pos, (await res.json()).title);
          return true;
        } catch (e) { return false; } finally { clearTimeout(timer); }
      };
      const todo = this.ids.map((_, p) => p).filter((p) => this.ids[p] && this.trackAt[p] === undefined);
      if (todo.length && await read(todo[0])) await Promise.all(todo.slice(1).map(read));
    }

    /* Anota qué canción hay en una posición. null: ninguna del álbum, o una versión alternativa. */
    learn(pos, title) {
      let found = title ? matchTrack(title, this.tracks) : null;
      if (found !== null && isAlternate(title, this.tracks[found])) {
        if (this.alt[found] === undefined) this.alt[found] = pos;
        found = null;
      }
      return (this.trackAt[pos] = found);
    }

    fail(text) { clearTimeout(this.blockTimer); this.ev.onNotice(text, "error"); this.ev.onStatus("error"); }

    /* Va a una canción del álbum. Si no se sabe dónde está, se prueba primero en su posición natural. */
    goTrack(i) {
      if (i >= this.tracks.length) return this.finish();
      this.target = i; this.tried = new Set(); this.failCode = 0;
      const known = Object.keys(this.trackAt).find((p) => this.trackAt[p] === i && !this.dead.has(+p));
      const pos = known === undefined ? this.expected(i) : +known;
      if (this.dead.has(pos) || (known === undefined && this.trackAt[pos] !== undefined)) return this.search(pos);
      this.load(pos);
    }

    /* Posición probable: a partir de la última canción anterior ya localizada. */
    expected(i) {
      let best = null;
      for (const p in this.trackAt) {
        const t = this.trackAt[p];
        if (t !== null && t < i && (best === null || t > this.trackAt[best])) best = p;
      }
      const guess = best === null ? i : +best + i - this.trackAt[best];
      return guess < this.ids.length && this.trackAt[guess] === undefined ? guess : i;
    }

    load(pos) {
      this.pos = pos; this.over = false; this.settled = this.trackAt[pos] === this.target;
      this.tried.add(pos);
      this.index = this.target;
      this.ev.onTrack({ index: this.target, title: this.tracks[this.target].title });
      this.ev.onStatus("loading");
      this.player.loadVideoById(this.ids[pos]);
      this.watchBlock();
    }

    /* La lista tiene otro orden: se busca la canción en las posiciones sin comprobar, sin sonido. */
    search(from, found) {
      const n = this.tracks.length;
      const free = this.ids.map((_, p) => p).filter((p) => !this.tried.has(p) && !this.dead.has(p) && this.trackAt[p] === undefined);
      const guess = found === undefined ? from : from + this.target - found;
      const rank = (p) => (p === guess ? -2 : this.long ? Math.abs(p - from) * 2 - (p > from ? 1 : 0) : p === n - 1 ? -1 : Math.abs(p - from));
      free.sort((x, y) => rank(x) - rank(y));
      if (free.length) { this.player.mute(); this.muted = true; return this.load(free[0]); }
      const spare = this.alt[this.target];
      if (spare !== undefined && !this.dead.has(spare)) { this.trackAt[spare] = this.target; return this.load(spare); }
      const gone = this.failCode ? "no se puede ver fuera de YouTube." : "no está en la lista de YouTube.";
      this.giveUp(this.target, `«${this.tracks[this.target].title}» ${gone}`);
    }

    sound() { if (this.muted) { this.muted = false; this.player.unMute(); } }

    giveUp(i, text) {
      this.lost.add(i); this.sound();
      clearTimeout(this.blockTimer);
      this.ev.onUnavailable(i);
      this.ev.onNotice(text + " Pasamos a la siguiente.", "info");
      this.index = i; this.ev.onStatus("loading");
      setTimeout(() => { if (this.target === i && !this.over) this.advance(); }, 1200);
    }

    /* Si pasados unos segundos no suena nada, el navegador lo ha bloqueado aunque no avise. */
    watchBlock() {
      clearTimeout(this.blockTimer);
      this.blockTimer = setTimeout(() => {
        const s = this.player.getPlayerState();
        if (s === 1 || (s === 3 && this.hasPlayed)) return;
        this.onBlocked();
      }, 4500);
    }

    onBlocked() {
      clearTimeout(this.blockTimer);
      if (this.player.getPlayerState() === 1 || this.over) return;
      if (this.tapped) this.ev.onNotice("Si no empieza a sonar, toca ▶ en la pantalla pequeña.", "info");
      this.ev.onStatus("blocked");
    }

    onState(s) {
      if (!this.ready) return;
      if (s === 1) {
        clearTimeout(this.blockTimer);
        if (this.over) return;
        this.hasPlayed = true; this.ending = false;
        if (this.checkTitle()) this.ev.onStatus("playing");
      } else if (s === 2) {
        if (!this.over) { clearTimeout(this.blockTimer); this.ev.onStatus("paused"); }
      } else if (s === 3) {
        this.ending = false;
        if (this.checkTitle() && this.hasPlayed) this.ev.onStatus("buffering");
      } else if (s === 0 && !this.ending && !this.over) {
        this.ending = true;
        this.advance();
      }
    }

    /* El título sale del vídeo que suena, no de la posición que debería tener. Devuelve false si hay que buscar otro. */
    checkTitle(late) {
      if (this.settled) { this.sound(); return true; }
      const pos = this.pos;
      let data = null;
      try { data = this.player.getVideoData(); } catch (e) { /* el título es una ayuda, no un requisito */ }
      if (!data || !data.title || (data.video_id && data.video_id !== this.ids[pos])) {
        if (!late) setTimeout(() => { if (this.pos === pos && !this.settled) this.checkTitle(true); }, 700);
        return true;
      }
      const found = this.learn(pos, data.title);
      if (found !== null && found !== this.target) { this.search(pos, found); return false; }
      if (found === null && (this.long || this.alt[this.target] === pos)) { this.search(pos); return false; }
      this.settled = true; this.sound();
      if (found === null) { this.index = null; this.ev.onTrack({ index: null, title: data.title }); }
      return true;
    }

    advance() {
      let i = this.target + 1;
      while (this.lost.has(i)) i++;
      this.goTrack(i);
    }

    finish() {
      clearTimeout(this.blockTimer);
      this.over = true; this.sound();
      if (this.lost.size >= this.tracks.length) return this.fail("No se puede reproducir ningún vídeo de esta lista desde aquí. Prueba con otra lista o con los MP3.");
      this.player.stopVideo();
      this.ev.onStatus("ended");
    }

    onError(code) {
      if (code === 153) return this.fail("YouTube ha rechazado el reproductor (error 153): no recibe la dirección de la página. Desactiva las extensiones de privacidad que oculten el «Referer» y recarga.");
      /* Un primer vídeo bloqueado no impide que llegue el resto de la lista: se sigue esperando. */
      if (!this.ready) { this.listError = code; return; }
      const pos = this.pos;
      if (this.dead.has(pos)) return;
      this.dead.add(pos);
      this.failCode = code;
      /* Puede haber otra versión de la misma canción en la lista. */
      const other = Object.keys(this.trackAt).find((p) => this.trackAt[p] === this.target && !this.dead.has(+p));
      if (other !== undefined) return this.load(+other);
      if (this.long || this.tried.size > 1 || this.alt[this.target] !== undefined) return this.search(pos);
      const why = code === 101 || code === 150 ? "no se puede ver fuera de YouTube." : "no está disponible en YouTube.";
      this.giveUp(this.target, `«${this.tracks[this.target].title}» ${why}`);
    }

    play() {
      this.tapped = true;
      if (!this.ready) return;
      if (this.over) return this.restart();
      this.player.playVideo();
      this.watchBlock();
    }
    pause() { if (this.ready) { clearTimeout(this.blockTimer); this.player.pauseVideo(); } }
    next() { if (this.ready) { this.tapped = true; this.advance(); } }
    prev() {
      if (!this.ready) return;
      this.tapped = true;
      if (this.time().current > 4 && !this.over) return this.seek(0);
      let i = this.target - 1;
      while (i > 0 && this.lost.has(i)) i--;
      if (i < 0 || this.lost.has(i)) return this.seek(0);
      this.goTrack(i);
    }
    playTrack(i) {
      this.tapped = true;
      if (!this.ready) { this.firstTarget = i; return; }
      if (this.lost.has(i)) return this.ev.onNotice(`«${this.tracks[i].title}» no está disponible en YouTube.`, "info");
      this.goTrack(i);
    }
    restart() { let i = 0; while (this.lost.has(i)) i++; this.goTrack(i); }
    seek(s) { if (this.ready) this.player.seekTo(s, true); }
    time() {
      if (!this.ready || this.over || !this.player.getDuration) return { current: 0, duration: 0 };
      return { current: this.player.getCurrentTime() || 0, duration: this.player.getDuration() || 0 };
    }
  }

  /* ---------- MP3 del repositorio ---------- */

  class LocalSource {
    constructor(album, base, events) {
      this.album = album; this.base = base; this.ev = events; this.tracks = album.tracks;
      this.index = 0; this.over = false; this.failures = 0; this.pre = null;
      /* Un único <audio> para todo el álbum: así el móvil deja pasar de canción con la pantalla bloqueada. */
      const a = (this.audio = new Audio());
      a.preload = "auto";
      a.addEventListener("playing", () => { this.failures = 0; this.ev.onStatus("playing"); this.media(); });
      a.addEventListener("waiting", () => { if (!a.paused) this.ev.onStatus("buffering"); });
      a.addEventListener("pause", () => { if (!a.ended && !this.over && !this.switching) this.ev.onStatus("paused"); });
      a.addEventListener("ended", () => this.advance());
      a.addEventListener("error", () => this.onError());
      a.addEventListener("timeupdate", () => { this.preload(); this.position(); });
    }

    path(i) { return `audio/${this.album.slug}/${this.tracks[i].file}`; }
    url(i) { return new URL(this.path(i), this.base).href; }

    init() { this.sessionActions(); this.load(0); }

    load(i) {
      this.index = i; this.over = false; this.switching = true;
      this.ev.onTrack({ index: i, title: this.tracks[i].title });
      this.ev.onStatus("loading");
      const old = this.blobUrl;
      if (this.pre && this.pre.index === i && this.pre.blobUrl) { this.blobUrl = this.pre.blobUrl; this.audio.src = this.blobUrl; }
      else { if (this.pre && this.pre.abort) this.pre.abort.abort(); this.blobUrl = null; this.audio.src = this.url(i); }
      this.pre = null;
      if (old) URL.revokeObjectURL(old);
      this.attempt();
      this.media();
    }

    attempt() {
      const p = this.audio.play();
      this.switching = false;
      if (p) p.catch((e) => { if (e.name === "NotAllowedError") this.ev.onStatus("blocked"); });
    }

    /* La siguiente canción se descarga solo cuando a la actual le queda poco. */
    preload() {
      const a = this.audio, n = this.index + 1;
      if (this.pre || n >= this.tracks.length || !a.duration || a.duration - a.currentTime > 25) return;
      const pre = (this.pre = { index: n, abort: new AbortController() });
      fetch(this.url(n), { signal: pre.abort.signal })
        .then((r) => (r.ok ? r.blob() : null))
        .then((b) => { if (b && this.pre === pre) pre.blobUrl = URL.createObjectURL(b); })
        .catch(() => { /* si falla, se cargará de la forma normal */ });
    }

    async onError() {
      const i = this.index;
      if (!this.audio.getAttribute("src")) return;
      let missing = false;
      try { missing = (await fetch(this.url(i), { method: "HEAD" })).status === 404; } catch (e) { /* sin conexión */ }
      if (i !== this.index) return;
      const t = this.tracks[i].title;
      if (!missing) { this.ev.onNotice(`No se ha podido cargar «${t}». Revisa la conexión y toca el vinilo para reintentar.`, "error"); this.ev.onStatus("paused"); this.retry = true; return; }
      this.ev.onUnavailable(i);
      this.ev.onNotice(`Falta el archivo de «${t}». Se esperaba: ${this.path(i)}`, "error");
      this.failures++;
      if (this.failures >= this.tracks.length || i + 1 >= this.tracks.length) { this.over = true; return this.ev.onStatus("error"); }
      setTimeout(() => { if (this.index === i) this.load(i + 1); }, 1500);
    }

    advance() { if (this.index + 1 < this.tracks.length) return this.load(this.index + 1); this.over = true; this.ev.onStatus("ended"); }
    play() {
      if (this.over) return this.restart();
      if (this.retry) { this.retry = false; this.ev.onNotice("", ""); return this.load(this.index); }
      this.attempt();
    }
    pause() { this.audio.pause(); }
    next() { this.advance(); if (this.over) this.audio.pause(); }
    prev() { if (this.audio.currentTime > 4 || this.index === 0) { this.seek(0); return this.play(); } this.load(this.index - 1); }
    playTrack(i) { this.failures = 0; this.ev.onNotice("", ""); this.load(i); }
    restart() { this.failures = 0; this.load(0); }
    seek(s) { try { this.audio.currentTime = s; } catch (e) { /* todavía sin datos */ } }
    time() { return this.over ? { current: 0, duration: 0 } : { current: this.audio.currentTime || 0, duration: isFinite(this.audio.duration) ? this.audio.duration : 0 }; }

    /* Título y controles en la pantalla de bloqueo. */
    media() {
      if (!("mediaSession" in navigator) || !window.MediaMetadata) return;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: this.tracks[this.index].title, artist: "Queen", album: `${this.album.title} (${this.album.year})`,
        artwork: [{ src: new URL(`assets/img/${this.album.slug}.png`, this.base).href, sizes: "512x512", type: "image/png" }]
      });
    }
    sessionActions() {
      if (!("mediaSession" in navigator)) return;
      const set = (n, f) => { try { navigator.mediaSession.setActionHandler(n, f); } catch (e) { /* acción no admitida */ } };
      set("play", () => this.play()); set("pause", () => this.pause());
      set("previoustrack", () => this.prev()); set("nexttrack", () => this.next());
      set("seekto", (d) => this.seek(d.seekTime));
    }
    position() {
      const { current, duration } = this.time();
      if (duration && navigator.mediaSession && navigator.mediaSession.setPositionState) {
        try { navigator.mediaSession.setPositionState({ duration, position: Math.min(current, duration), playbackRate: 1 }); } catch (e) { /* datos a medias */ }
      }
    }
  }

  window.Sources = { YouTubeSource, LocalSource, matchTrack };
})();
