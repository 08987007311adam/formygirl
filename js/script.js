(function () {
  var cfg = window.LETTER_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };

  var stage = $("stage");
  var openBtn = $("openBtn");
  var song = $("song");
  var musicBtn = $("musicBtn");
  var toast = $("toast");
  var ytHolder = $("ytHolder");

  var usingYT = false;
  var ytPlayer = null;
  var playing = false;
  var opened = false;

  if (cfg.nameTo) $("nameTo").textContent = cfg.nameTo;
  if (cfg.nameFrom) $("nameFrom").textContent = cfg.nameFrom;

  /* ---------- hiasan melayang ---------- */
  var icons = ["💗", "🌸", "✨", "🎀", "💕", "🌷", "⭐", "🤍"];
  var floaties = $("floaties");
  for (var i = 0; i < 16; i++) {
    var f = document.createElement("span");
    f.className = "floaty";
    f.textContent = icons[i % icons.length];
    f.style.left = Math.random() * 100 + "%";
    f.style.fontSize = 14 + Math.random() * 18 + "px";
    f.style.animationDuration = 9 + Math.random() * 10 + "s";
    f.style.animationDelay = -Math.random() * 15 + "s";
    floaties.appendChild(f);
  }

  /* ---------- toast ---------- */
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4500);
  }

  /* ---------- efek hati meletus ---------- */
  function burst(x, y) {
    var hearts = ["💗", "💕", "💖", "🌸", "✨"];
    for (var i = 0; i < 14; i++) {
      var b = document.createElement("span");
      b.className = "burst";
      b.textContent = hearts[i % hearts.length];
      b.style.left = x + "px";
      b.style.top = y + "px";
      var a = Math.random() * Math.PI * 2;
      var d = 70 + Math.random() * 110;
      b.style.setProperty("--dx", Math.cos(a) * d + "px");
      b.style.setProperty("--dy", Math.sin(a) * d - 40 + "px");
      b.style.setProperty("--rot", (Math.random() * 90 - 45) + "deg");
      document.body.appendChild(b);
      (function (el) { setTimeout(function () { el.remove(); }, 1500); })(b);
    }
  }

  /* ---------- efek bunga ---------- */
  function flowerEffect() {
    var flowers = ["🌸", "🌷", "🌺", "🌼", "💮", "🪷", "🌹", "🌻"];
    var w = window.innerWidth;
    var h = window.innerHeight;

    // hujan bunga dari atas
    for (var i = 0; i < 40; i++) {
      (function (i) {
        setTimeout(function () {
          var f = document.createElement("span");
          f.className = "flower-fall";
          f.textContent = flowers[Math.floor(Math.random() * flowers.length)];
          f.style.left = Math.random() * w + "px";
          f.style.fontSize = 18 + Math.random() * 22 + "px";
          var dur = 4 + Math.random() * 3;
          f.style.animationDuration = dur + "s";
          f.style.setProperty("--sway", (Math.random() * 120 - 60) + "px");
          f.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
          document.body.appendChild(f);
          setTimeout(function () { f.remove(); }, dur * 1000 + 200);
        }, i * 110);
      })(i);
    }

    // bunga mekar keluar dari amplop
    var env = $("envelope").getBoundingClientRect();
    var cx = env.left + env.width / 2;
    var cy = env.top + env.height / 2;
    for (var j = 0; j < 18; j++) {
      var b = document.createElement("span");
      b.className = "flower-pop";
      b.textContent = flowers[j % flowers.length];
      b.style.left = cx + "px";
      b.style.top = cy + "px";
      var a = (Math.PI * 2 * j) / 18;
      var d = 110 + Math.random() * 130;
      b.style.setProperty("--dx", Math.cos(a) * d + "px");
      b.style.setProperty("--dy", Math.sin(a) * d - 60 + "px");
      b.style.setProperty("--spin", (Math.random() * 540 - 270) + "deg");
      b.style.fontSize = 24 + Math.random() * 20 + "px";
      document.body.appendChild(b);
      (function (el) { setTimeout(function () { el.remove(); }, 2300); })(b);
    }
  }

  /* ---------- musik ---------- */
  function setPlayingUI(on) {
    playing = on;
    musicBtn.classList.toggle("paused", !on);
  }

  function loadYouTube(cb) {
    if (!cfg.YOUTUBE_ID) { cb(false); return; }
    var host = document.createElement("div");
    host.id = "ytPlayer";
    ytHolder.appendChild(host);

    function create() {
      ytPlayer = new YT.Player("ytPlayer", {
        width: "200", height: "200",
        videoId: cfg.YOUTUBE_ID,
        playerVars: { autoplay: 1, loop: 1, playlist: cfg.YOUTUBE_ID, playsinline: 1 },
        events: {
          onReady: function (e) { usingYT = true; e.target.playVideo(); setPlayingUI(true); cb(true); },
          onError: function () { cb(false); }
        }
      });
    }
    if (window.YT && window.YT.Player) { create(); return; }
    window.onYouTubeIframeAPIReady = create;
    var s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = function () { cb(false); };
    document.head.appendChild(s);
  }

  function startMusic() {
    musicBtn.hidden = false;
    setPlayingUI(false);
    var p;
    try { p = song.play(); } catch (e) { p = Promise.reject(e); }
    if (p && p.then) {
      p.then(function () { setPlayingUI(true); })
       .catch(function () {
         loadYouTube(function (ok) {
           if (!ok) {
             showToast("Lagu belum ketemu 🥺 taruh file di assets/jatuh-suka.mp3 atau isi YOUTUBE_ID di js/config.js");
           }
         });
       });
    }
  }

  song.addEventListener("error", function () {
    if (opened && !playing && !usingYT) {
      loadYouTube(function (ok) {
        if (!ok) showToast("Lagu belum ketemu 🥺 taruh file di assets/jatuh-suka.mp3 atau isi YOUTUBE_ID di js/config.js");
      });
    }
  });

  musicBtn.addEventListener("click", function () {
    if (usingYT && ytPlayer) {
      if (playing) { ytPlayer.pauseVideo(); setPlayingUI(false); }
      else { ytPlayer.playVideo(); setPlayingUI(true); }
      return;
    }
    if (song.paused) {
      var p = song.play();
      if (p && p.then) p.then(function () { setPlayingUI(true); }).catch(function () {
        showToast("Lagu belum bisa diputar 🥺");
      });
    } else {
      song.pause();
      setPlayingUI(false);
    }
  });

  /* ---------- buka surat ---------- */
  function openLetter(ev) {
    if (opened) return;
    opened = true;

    var r = openBtn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
    flowerEffect();

    // musik dimulai dari klik (aman dari blokir autoplay browser)
    startMusic();

    stage.classList.add("opened");
    window.scrollTo({ top: 0, behavior: "smooth" });

    var paras = document.querySelectorAll("#letterBody p");
    paras.forEach(function (p, idx) {
      setTimeout(function () { p.classList.add("show"); }, 1700 + idx * 900);
    });
  }

  openBtn.addEventListener("click", openLetter);
  $("seal").addEventListener("click", openLetter);
  $("envelope").addEventListener("click", function (e) {
    if (!opened && e.target.closest("#envelope")) openLetter(e);
  });
})();
