/* Menú principal: los seis discos en su cubeta. */
(function () {
  "use strict";
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const list = document.getElementById("crate");
  window.ALBUMS.forEach((album) => {
    const li = document.createElement("li");
    li.dataset.album = album.slug;
    Art.applyTheme(li, album);
    li.innerHTML = `<a href="./${album.slug}/">
      <span class="peek" aria-hidden="true"><span class="peek-disc"></span><span class="peek-label">${Art.label(album)}</span></span>
      <span class="cover">${Art.sleeve(album)}<span class="spine"><span class="name">${esc(album.title)}</span><span class="year">${album.year}</span></span></span></a>`;
    list.appendChild(li);
  });
})();
