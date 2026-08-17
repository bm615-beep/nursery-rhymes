/* =========================================================
   Hush-a-Bye Rhymes — custom audio player
   Vanilla JS, no dependencies. Builds one player per track
   from the TRACKS list and keeps only one track playing
   at a time.
   ========================================================= */

(function () {
  "use strict";

  // EDIT: add / remove / reorder tracks here. `file` must match a
  // filename inside the audio/ folder. `title` is what's shown on screen.
  var TRACKS = [
    { file: "Slow_playful.mp3",     title: "Slow & Playful" },
    { file: "Positive.mp3",         title: "Positive" },
    { file: "Calm_Optimistic.mp3",  title: "Calm & Optimistic" },
    { file: "Fairytale.mp3",        title: "Fairytale" },
    { file: "Melodic_music_box.mp3",title: "Melodic Music Box" },
    { file: "Dreaming.mp3",         title: "Dreaming" },
    { file: "Calming.mp3",          title: "Calming" },
    { file: "Lullaby.mp3",          title: "Lullaby" },
    { file: "Sleepy.mp3",           title: "Sleepy" },
    { file: "Time_for_Sleep.mp3",   title: "Time for Sleep" }
  ];

  var AUDIO_DIR = "audio/";

  var ICON_PLAY =
    '<svg class="icon-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var ICON_PAUSE =
    '<svg class="icon-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function buildTrackElement(track, index) {
    var li = document.createElement("li");
    li.className = "track";

    var playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "track__play";
    playBtn.setAttribute("aria-label", "Play " + track.title);
    playBtn.setAttribute("aria-pressed", "false");
    playBtn.innerHTML = ICON_PLAY + ICON_PAUSE;

    var body = document.createElement("div");
    body.className = "track__body";

    var row = document.createElement("div");
    row.className = "track__row";

    var name = document.createElement("span");
    name.className = "track__name";
    var num = document.createElement("span");
    num.className = "track__index";
    num.textContent = String(index + 1).padStart ? String(index + 1).padStart(2, "0") : ("0" + (index + 1)).slice(-2);
    name.appendChild(num);
    name.appendChild(document.createTextNode(track.title));

    var times = document.createElement("span");
    times.className = "track__times";
    times.textContent = "0:00 / --:--";

    row.appendChild(name);
    row.appendChild(times);

    var seek = document.createElement("input");
    seek.type = "range";
    seek.className = "track__seek";
    seek.min = "0";
    seek.max = "100";
    seek.value = "0";
    seek.step = "0.1";
    seek.setAttribute("aria-label", "Seek position in " + track.title);

    body.appendChild(row);
    body.appendChild(seek);

    var audio = document.createElement("audio");
    audio.preload = "metadata";
    audio.src = AUDIO_DIR + track.file;

    li.appendChild(playBtn);
    li.appendChild(body);
    li.appendChild(audio);

    return { li: li, playBtn: playBtn, times: times, seek: seek, audio: audio, title: track.title };
  }

  function init() {
    var list = document.getElementById("playlist");
    if (!list) return;

    var players = TRACKS.map(buildTrackElement);
    players.forEach(function (p) { list.appendChild(p.li); });

    var isSeeking = false;

    function pauseAllExcept(current) {
      players.forEach(function (p) {
        if (p !== current && !p.audio.paused) {
          p.audio.pause();
        }
      });
    }

    function setPlayingUI(p, playing) {
      p.li.classList.toggle("track--playing", playing);
      p.playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      p.playBtn.setAttribute("aria-label", (playing ? "Pause " : "Play ") + p.title);
    }

    players.forEach(function (p) {
      p.playBtn.addEventListener("click", function () {
        if (p.audio.paused) {
          pauseAllExcept(p);
          // play() returns a promise on modern browsers (incl. iOS Safari);
          // guard in case autoplay/user-gesture rules reject it.
          var playPromise = p.audio.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(function () {
              setPlayingUI(p, false);
            });
          }
        } else {
          p.audio.pause();
        }
      });

      p.audio.addEventListener("play", function () {
        setPlayingUI(p, true);
      });

      p.audio.addEventListener("pause", function () {
        setPlayingUI(p, false);
      });

      p.audio.addEventListener("ended", function () {
        setPlayingUI(p, false);
        p.audio.currentTime = 0;
        p.seek.value = "0";
        p.seek.style.setProperty("--progress", "0%");
        p.times.textContent = "0:00 / " + formatTime(p.audio.duration);
      });

      p.audio.addEventListener("loadedmetadata", function () {
        var dur = p.audio.duration;
        p.seek.max = String(dur || 0);
        p.times.textContent = formatTime(p.audio.currentTime) + " / " + formatTime(dur);
      });

      p.audio.addEventListener("timeupdate", function () {
        if (isSeeking) return;
        var dur = p.audio.duration || 0;
        p.seek.value = String(p.audio.currentTime);
        var pct = dur ? (p.audio.currentTime / dur) * 100 : 0;
        p.seek.style.setProperty("--progress", pct + "%");
        p.times.textContent = formatTime(p.audio.currentTime) + " / " + formatTime(dur);
      });

      p.seek.addEventListener("input", function () {
        isSeeking = true;
        var dur = p.audio.duration || 0;
        var pct = dur ? (Number(p.seek.value) / dur) * 100 : 0;
        p.seek.style.setProperty("--progress", pct + "%");
        p.times.textContent = formatTime(Number(p.seek.value)) + " / " + formatTime(dur);
      });

      p.seek.addEventListener("change", function () {
        p.audio.currentTime = Number(p.seek.value);
        isSeeking = false;
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
