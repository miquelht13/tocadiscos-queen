/*
  DATOS DE LOS ÁLBUMES: este es el único archivo que tienes que tocar.

  source       "youtube"  reproduce la lista de YouTube indicada en playlistId
               "local"    reproduce los MP3 de audio/<slug>/
  playlistId   lo que va detrás de "list=" en la URL de una lista de YouTube.
               Con "PEGAR_PLAYLIST_ID" la página avisa de que falta.
  tracks       en orden. "title" es lo que se ve y "file" el nombre del MP3.
               Opcional: youtubeId: "XXXXXXXXXXX" fija el vídeo de esa canción,
               por si uno no está disponible o quieres otra versión.
*/
window.ALBUMS = [
  {
    slug: "a-night-at-the-opera",
    title: "A Night at the Opera",
    labelLines: ["A Night", "at the Opera"],
    year: 1975,
    source: "youtube",
    playlistId: "OLAK5uy_koCc1kMUgallTkTpmwe9CW6WjHFfUmX54",
    theme: {
      font: "Bodoni Moda", scale: 1.06, tracking: "-0.01em",
      room: "#3a0d14", roomDeep: "#120508", light: "#ffcf8a",
      plinth: "#6e1420", plinthDark: "#33070d", trim: "#d9ad5b",
      accent: "#f0c674", label: "#a3172a", labelInk: "#ffe9bd", labelAlt: "#d9ad5b"
    },
    tracks: [
      { title: "Death on Two Legs", file: "01-death-on-two-legs.mp3" },
      { title: "Lazing on a Sunday Afternoon", file: "02-lazing-on-a-sunday-afternoon.mp3" },
      { title: "I'm in Love with My Car", file: "03-im-in-love-with-my-car.mp3" },
      { title: "You're My Best Friend", file: "04-youre-my-best-friend.mp3" },
      { title: "'39", file: "05-39.mp3" },
      { title: "Sweet Lady", file: "06-sweet-lady.mp3" },
      { title: "Seaside Rendezvous", file: "07-seaside-rendezvous.mp3" },
      { title: "The Prophet's Song", file: "08-the-prophets-song.mp3" },
      { title: "Love of My Life", file: "09-love-of-my-life.mp3" },
      { title: "Good Company", file: "10-good-company.mp3" },
      { title: "Bohemian Rhapsody", file: "11-bohemian-rhapsody.mp3" },
      { title: "God Save the Queen", file: "12-god-save-the-queen.mp3" }
    ]
  },
  {
    slug: "news-of-the-world",
    title: "News of the World",
    labelLines: ["News of", "the World"],
    year: 1977,
    source: "youtube",
    playlistId: "OLAK5uy_ne7YdFQaeaLrN3-2HCWCHBjSdk72wvSN0",
    theme: {
      font: "Saira Stencil One", scale: 1.04, tracking: "0.01em",
      room: "#12301f", roomDeep: "#050d09", light: "#c9f2a6",
      plinth: "#4d6157", plinthDark: "#1c2822", trim: "#a9bbb0",
      accent: "#a8e05f", label: "#cfe3c0", labelInk: "#16261c", labelAlt: "#2f7d46"
    },
    tracks: [
      { title: "We Will Rock You", file: "01-we-will-rock-you.mp3" },
      { title: "We Are the Champions", file: "02-we-are-the-champions.mp3" },
      { title: "Sheer Heart Attack", file: "03-sheer-heart-attack.mp3" },
      { title: "All Dead, All Dead", file: "04-all-dead-all-dead.mp3" },
      { title: "Spread Your Wings", file: "05-spread-your-wings.mp3" },
      { title: "Fight from the Inside", file: "06-fight-from-the-inside.mp3" },
      { title: "Get Down, Make Love", file: "07-get-down-make-love.mp3" },
      { title: "Sleeping on the Sidewalk", file: "08-sleeping-on-the-sidewalk.mp3" },
      { title: "Who Needs You", file: "09-who-needs-you.mp3" },
      { title: "It's Late", file: "10-its-late.mp3" },
      { title: "My Melancholy Blues", file: "11-my-melancholy-blues.mp3" }
    ]
  },
  {
    slug: "the-game",
    title: "The Game",
    labelLines: ["The Game"],
    year: 1980,
    source: "youtube",
    playlistId: "OLAK5uy_mupS0Ux_gZ9LIVT0RR4IO-ovT4IZOCHwo",
    theme: {
      font: "Michroma", scale: 0.8, tracking: "-0.03em",
      room: "#2b2e34", roomDeep: "#0a0b0d", light: "#e8f0ff",
      plinth: "#a2a8b1", plinthDark: "#4a4f57", trim: "#f3f5f8",
      accent: "#ff6a5c", label: "#c9cdd4", labelInk: "#14161a", labelAlt: "#d3212c"
    },
    tracks: [
      { title: "Play the Game", file: "01-play-the-game.mp3" },
      { title: "Dragon Attack", file: "02-dragon-attack.mp3" },
      { title: "Another One Bites the Dust", file: "03-another-one-bites-the-dust.mp3" },
      { title: "Need Your Loving Tonight", file: "04-need-your-loving-tonight.mp3" },
      { title: "Crazy Little Thing Called Love", file: "05-crazy-little-thing-called-love.mp3" },
      { title: "Rock It (Prime Jive)", file: "06-rock-it-prime-jive.mp3" },
      { title: "Don't Try Suicide", file: "07-dont-try-suicide.mp3" },
      { title: "Sail Away Sweet Sister", file: "08-sail-away-sweet-sister.mp3" },
      { title: "Coming Soon", file: "09-coming-soon.mp3" },
      { title: "Save Me", file: "10-save-me.mp3" }
    ]
  },
  {
    slug: "the-works",
    title: "The Works",
    labelLines: ["The", "Works"],
    year: 1984,
    source: "youtube",
    playlistId: "OLAK5uy_mpq9qD7FuzwNnXAOOxsdfm4z1cvUk_iPU",
    theme: {
      font: "Limelight", scale: 1, tracking: "0",
      room: "#0d3036", roomDeep: "#040f12", light: "#ffc08a",
      plinth: "#8d4e2c", plinthDark: "#3d1e10", trim: "#eaa878",
      accent: "#ffab73", label: "#0f4a52", labelInk: "#ffd9b8", labelAlt: "#d8814c"
    },
    tracks: [
      { title: "Radio Ga Ga", file: "01-radio-ga-ga.mp3" },
      { title: "Tear It Up", file: "02-tear-it-up.mp3" },
      { title: "It's a Hard Life", file: "03-its-a-hard-life.mp3" },
      { title: "Man on the Prowl", file: "04-man-on-the-prowl.mp3" },
      { title: "Machines (Or 'Back to Humans')", file: "05-machines-or-back-to-humans.mp3" },
      { title: "I Want to Break Free", file: "06-i-want-to-break-free.mp3" },
      { title: "Keep Passing the Open Windows", file: "07-keep-passing-the-open-windows.mp3" },
      { title: "Hammer to Fall", file: "08-hammer-to-fall.mp3" },
      { title: "Is This the World We Created...?", file: "09-is-this-the-world-we-created.mp3" }
    ]
  },
  {
    slug: "a-kind-of-magic",
    title: "A Kind of Magic",
    labelLines: ["A Kind", "of Magic"],
    year: 1986,
    source: "youtube",
    playlistId: "OLAK5uy_m6xtgSxDjAVEnQ4UP-Ga79cc47uJl31WY",
    theme: {
      font: "Luckiest Guy", scale: 1.04, tracking: "0.01em",
      room: "#2a1467", roomDeep: "#0c0524", light: "#ff9ed8",
      plinth: "#4a22a8", plinthDark: "#1d0b4d", trim: "#ffd23f",
      accent: "#ffd23f", label: "#ff6b2c", labelInk: "#fff6dc", labelAlt: "#17c3c9"
    },
    tracks: [
      { title: "One Vision", file: "01-one-vision.mp3" },
      { title: "A Kind of Magic", file: "02-a-kind-of-magic.mp3" },
      { title: "One Year of Love", file: "03-one-year-of-love.mp3" },
      { title: "Pain Is So Close to Pleasure", file: "04-pain-is-so-close-to-pleasure.mp3" },
      { title: "Friends Will Be Friends", file: "05-friends-will-be-friends.mp3" },
      { title: "Who Wants to Live Forever", file: "06-who-wants-to-live-forever.mp3" },
      { title: "Gimme the Prize", file: "07-gimme-the-prize.mp3" },
      { title: "Don't Lose Your Head", file: "08-dont-lose-your-head.mp3" },
      { title: "Princes of the Universe", file: "09-princes-of-the-universe.mp3" }
    ]
  },
  {
    slug: "innuendo",
    title: "Innuendo",
    labelLines: ["Innuendo"],
    year: 1991,
    source: "youtube",
    playlistId: "OLAK5uy_kNqEuGwo4YYZ3NYQjhlJBERs6-FDGRZug",
    theme: {
      font: "IM Fell Double Pica", scale: 1.16, tracking: "0",
      room: "#4b4436", roomDeep: "#15120d", light: "#fff0cf",
      plinth: "#c9bb9b", plinthDark: "#75684c", trim: "#7c2f4d",
      accent: "#f3d9a0", label: "#f1e6cc", labelInk: "#3a1526", labelAlt: "#8c2f55"
    },
    tracks: [
      { title: "Innuendo", file: "01-innuendo.mp3" },
      { title: "I'm Going Slightly Mad", file: "02-im-going-slightly-mad.mp3" },
      { title: "Headlong", file: "03-headlong.mp3" },
      { title: "I Can't Live with You", file: "04-i-cant-live-with-you.mp3" },
      { title: "Don't Try So Hard", file: "05-dont-try-so-hard.mp3" },
      { title: "Ride the Wild Wind", file: "06-ride-the-wild-wind.mp3" },
      { title: "All God's People", file: "07-all-gods-people.mp3" },
      { title: "These Are the Days of Our Lives", file: "08-these-are-the-days-of-our-lives.mp3" },
      { title: "Delilah", file: "09-delilah.mp3" },
      { title: "The Hitman", file: "10-the-hitman.mp3" },
      { title: "Bijou", file: "11-bijou.mp3" },
      { title: "The Show Must Go On", file: "12-the-show-must-go-on.mp3" }
    ]
  }
];
