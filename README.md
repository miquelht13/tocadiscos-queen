# Tocadiscos de seis discos de Queen

Web estática que funciona como un tocadiscos. Cada álbum tiene su propia dirección, pensada para abrirse al acercar el móvil a una etiqueta NFC. No hay que compilar ni instalar nada.

## Archivos

```
.
├── index.html                  menú con los seis discos
├── .nojekyll                   GitHub Pages publica los archivos tal cual
├── README.md
├── a-night-at-the-opera/index.html
├── news-of-the-world/index.html
├── the-game/index.html
├── the-works/index.html
├── a-kind-of-magic/index.html
├── innuendo/index.html
├── assets/
│   ├── css/
│   │   ├── base.css            fuentes y estilos comunes
│   │   ├── album.css           tocadiscos
│   │   └── menu.css            colección
│   ├── js/
│   │   ├── albums.js           DATOS: lo único que tienes que editar
│   │   ├── art.js              dibujos de etiquetas y fundas (SVG)
│   │   ├── sources.js          YouTube y MP3, con la misma interfaz
│   │   ├── player.js           página de álbum
│   │   └── menu.js             menú
│   ├── fonts/                  siete fuentes libres y LICENCIAS.txt
│   └── img/                    icono y una imagen por disco (pantalla de bloqueo)
└── audio/                      una carpeta por álbum, para los MP3 (opcional)
    ├── a-night-at-the-opera/.gitkeep
    ├── news-of-the-world/.gitkeep
    ├── the-game/.gitkeep
    ├── the-works/.gitkeep
    ├── a-kind-of-magic/.gitkeep
    └── innuendo/.gitkeep
```

## 1. Publicarla en GitHub Pages

1. Crea un repositorio en GitHub. Con una cuenta gratuita tiene que ser **público** para usar Pages.
2. Sube el **contenido** de esta carpeta a la raíz del repositorio: `index.html` debe quedar en la raíz, no dentro de otra carpeta.
   - Desde el navegador: *Add file → Upload files* y arrastra todo. Comprueba que también ha subido `.nojekyll`, porque algunos sistemas ocultan los archivos que empiezan por punto. Si falta, créalo con *Add file → Create new file*, con ese nombre y vacío.
   - Con git:
     ```
     git init -b main
     git add .
     git commit -m "Tocadiscos"
     git remote add origin https://github.com/USUARIO/REPO.git
     git push -u origin main
     ```
3. En el repositorio: *Settings → Pages → Source: Deploy from a branch → main → / (root) → Save*.
4. Al cabo de un par de minutos estará en `https://USUARIO.github.io/REPO/`.

Las rutas son relativas, así que funciona con cualquier nombre de repositorio. Decide el nombre antes de grabar las etiquetas: si lo cambias, cambian las direcciones.

Si la abres con doble clic desde tu ordenador (`file://`), YouTube dará el error 153. Para probarla en local, ejecuta `python3 -m http.server` en esta carpeta y entra en `http://localhost:8000/`.

## 2. Listas de YouTube

Ya están puestas en `assets/js/albums.js`:

| Álbum | `playlistId` | Lista |
|---|---|---|
| A Night at the Opera | `OLAK5uy_koCc1kMUgallTkTpmwe9CW6WjHFfUmX54` | [abrir](https://www.youtube.com/playlist?list=OLAK5uy_koCc1kMUgallTkTpmwe9CW6WjHFfUmX54) |
| News of the World | `OLAK5uy_ne7YdFQaeaLrN3-2HCWCHBjSdk72wvSN0` | [abrir](https://www.youtube.com/playlist?list=OLAK5uy_ne7YdFQaeaLrN3-2HCWCHBjSdk72wvSN0) |
| The Game | `OLAK5uy_mupS0Ux_gZ9LIVT0RR4IO-ovT4IZOCHwo` | [abrir](https://www.youtube.com/playlist?list=OLAK5uy_mupS0Ux_gZ9LIVT0RR4IO-ovT4IZOCHwo) |
| The Works | `OLAK5uy_mpq9qD7FuzwNnXAOOxsdfm4z1cvUk_iPU` | [abrir](https://www.youtube.com/playlist?list=OLAK5uy_mpq9qD7FuzwNnXAOOxsdfm4z1cvUk_iPU) |
| A Kind of Magic | `OLAK5uy_m6xtgSxDjAVEnQ4UP-Ga79cc47uJl31WY` | [abrir](https://www.youtube.com/playlist?list=OLAK5uy_m6xtgSxDjAVEnQ4UP-Ga79cc47uJl31WY) |
| Innuendo | `OLAK5uy_kNqEuGwo4YYZ3NYQjhlJBERs6-FDGRZug` | [abrir](https://www.youtube.com/playlist?list=OLAK5uy_kNqEuGwo4YYZ3NYQjhlJBERs6-FDGRZug) |

Son las listas de álbum que YouTube genera para Queen, no listas hechas a mano por el canal. Las localicé con un buscador y no las he podido reproducir. Dos detalles sin confirmar:

- **A Night at the Opera**: están las 12 canciones, pero en un resultado «Love of My Life» aparecía al final. La web la busca y la pone en su sitio.
- **The Works**: vi las ocho primeras en orden; el título de la novena salía cortado.

Si una lista trae canciones extra al final, la web no las reproduce.

**Cambiar una lista.** Ábrela en YouTube y copia lo que va detrás de `list=` en la dirección (hasta el siguiente `&`, si lo hay). Pégalo en `playlistId`. La lista tiene que ser pública u oculta, no privada.

**Fijar el vídeo de una canción.** Si una canción no se puede ver fuera de YouTube, añade otro vídeo solo para ella. El identificador son los 11 caracteres que van detrás de `v=`:

```js
{ title: "Radio Ga Ga", file: "01-radio-ga-ga.mp3", youtubeId: "XXXXXXXXXXX" },
```

## 3. Usar MP3 en lugar de YouTube (opcional)

1. Pon los MP3 en la carpeta de su álbum con **exactamente** los nombres de abajo.
2. En `assets/js/albums.js`, cambia en ese álbum `source: "youtube"` por `source: "local"`.
3. Sube los cambios. Las direcciones de las etiquetas no cambian, y puedes tener unos álbumes en un modo y otros en el otro.

Ten en cuenta:

- GitHub rechaza archivos de más de 100 MB, y desde el navegador el máximo es 25 MB por archivo. Un MP3 normal ocupa mucho menos.
- No uses Git LFS: GitHub Pages no sirve esos archivos.
- Mayúsculas y minúsculas cuentan: `01-Innuendo.MP3` no funciona.
- Lo que hay en un repositorio público lo puede descargar cualquiera. Tener el disco no da derecho a publicar las canciones, y GitHub puede retirarlas si el titular lo reclama.

### Nombres exactos

**A Night at the Opera** → `audio/a-night-at-the-opera/`

```
01-death-on-two-legs.mp3
02-lazing-on-a-sunday-afternoon.mp3
03-im-in-love-with-my-car.mp3
04-youre-my-best-friend.mp3
05-39.mp3
06-sweet-lady.mp3
07-seaside-rendezvous.mp3
08-the-prophets-song.mp3
09-love-of-my-life.mp3
10-good-company.mp3
11-bohemian-rhapsody.mp3
12-god-save-the-queen.mp3
```

**News of the World** → `audio/news-of-the-world/`

```
01-we-will-rock-you.mp3
02-we-are-the-champions.mp3
03-sheer-heart-attack.mp3
04-all-dead-all-dead.mp3
05-spread-your-wings.mp3
06-fight-from-the-inside.mp3
07-get-down-make-love.mp3
08-sleeping-on-the-sidewalk.mp3
09-who-needs-you.mp3
10-its-late.mp3
11-my-melancholy-blues.mp3
```

**The Game** → `audio/the-game/`

```
01-play-the-game.mp3
02-dragon-attack.mp3
03-another-one-bites-the-dust.mp3
04-need-your-loving-tonight.mp3
05-crazy-little-thing-called-love.mp3
06-rock-it-prime-jive.mp3
07-dont-try-suicide.mp3
08-sail-away-sweet-sister.mp3
09-coming-soon.mp3
10-save-me.mp3
```

**The Works** → `audio/the-works/`

```
01-radio-ga-ga.mp3
02-tear-it-up.mp3
03-its-a-hard-life.mp3
04-man-on-the-prowl.mp3
05-machines-or-back-to-humans.mp3
06-i-want-to-break-free.mp3
07-keep-passing-the-open-windows.mp3
08-hammer-to-fall.mp3
09-is-this-the-world-we-created.mp3
```

**A Kind of Magic** → `audio/a-kind-of-magic/`

```
01-one-vision.mp3
02-a-kind-of-magic.mp3
03-one-year-of-love.mp3
04-pain-is-so-close-to-pleasure.mp3
05-friends-will-be-friends.mp3
06-who-wants-to-live-forever.mp3
07-gimme-the-prize.mp3
08-dont-lose-your-head.mp3
09-princes-of-the-universe.mp3
```

**Innuendo** → `audio/innuendo/`

```
01-innuendo.mp3
02-im-going-slightly-mad.mp3
03-headlong.mp3
04-i-cant-live-with-you.mp3
05-dont-try-so-hard.mp3
06-ride-the-wild-wind.mp3
07-all-gods-people.mp3
08-these-are-the-days-of-our-lives.mp3
09-delilah.mp3
10-the-hitman.mp3
11-bijou.mp3
12-the-show-must-go-on.mp3
```

## 4. Grabar las etiquetas NFC

Estas son las direcciones definitivas. Conserva la barra final.

```
https://miquelht13.github.io/tocadiscos-queen/a-night-at-the-opera/
https://miquelht13.github.io/tocadiscos-queen/news-of-the-world/
https://miquelht13.github.io/tocadiscos-queen/the-game/
https://miquelht13.github.io/tocadiscos-queen/the-works/
https://miquelht13.github.io/tocadiscos-queen/a-kind-of-magic/
https://miquelht13.github.io/tocadiscos-queen/innuendo/
```

Con la app **NFC Tools** (Android o iPhone):

1. *Escribir → Añadir un registro → URL / URI*. Es el registro NDEF de tipo URL.
2. Pega la dirección del álbum. Si la app ya muestra `https://` aparte, no lo repitas.
3. *Escribir* y acerca la etiqueta a la antena, en la parte trasera del móvil.
4. Comprueba con *Leer* que la dirección es la correcta y ciérrala. Acerca de nuevo el móvil con la pantalla encendida: debe abrirse el álbum.

Deja un solo registro por etiqueta. No la bloquees hasta que todo esté probado: bloquearla es irreversible. Para cambiar de dirección, escribe encima.

## Qué esperar en el móvil

- **Primer toque.** Lo normal es que el móvil no deje sonar nada solo. El disco sale parado y un toque en el vinilo lo pone en marcha.
- **Pantalla bloqueada.** Con YouTube la música se para al bloquear el móvil o cambiar de app. Con MP3 está preparada para seguir, pasar de canción y mostrar los controles en la pantalla de bloqueo.
- **Anuncios.** YouTube puede ponerlos antes de una canción.
- **Pantallita del vídeo.** Tiene que verse y medir al menos 200 × 200 px; lo exige YouTube. No la tapes ni la reduzcas.

## Si algo falla

| Lo que ves | Qué hacer |
|---|---|
| «Falta la lista…» | Pon el `playlistId` del álbum. |
| Error 153 | Abre la web por `https://`, no con doble clic. Si pasa en la web publicada, puede ser un bloqueador o un navegador que oculta la página de origen. |
| «…no se puede ver fuera de YouTube» | Fija otro vídeo con `youtubeId`. |
| «Falta el archivo…» | Sube el MP3 con el nombre que indica el mensaje. |
| Error 404 en toda la web | Revisa *Settings → Pages* y que `index.html` esté en la raíz. |
| No ves un cambio | GitHub tarda un par de minutos; después recarga. |

Proyecto personal, sin relación con Queen ni con su discográfica. Los dibujos son originales.
