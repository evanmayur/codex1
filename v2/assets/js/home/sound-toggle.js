// ------------------------------------------------------------------
// Ambient music, opt-in only. It lives in the AirPods section of the
// about page: nothing plays until the visitor presses the play button
// there, and nothing is remembered between visits.
//
// The 5.7MB track is preload="none", so nothing downloads until it is
// actually going to play.
//
// `playing` is what the visitor asked for; `sounding` is what the audio
// element is really doing (the two differ while the track buffers).
//
// Credit is required by the Bensound licence and lives in the footer of
// every page that loads this script.
// ------------------------------------------------------------------
(function () {
  var SRC = 'assets/audio/studio-loop.wav';
  var VOLUME = 0.32;
  var FADE = 900;              // ms, both directions

  var audio = null;
  var fadeTimer = null;
  var playing = false;
  var sounding = false;        // the audio element is really playing right now
  var buttons = [];

  function getAudio() {
    if (audio) return audio;
    audio = document.createElement('audio');
    // a page that sits deeper in the tree passes its own path on the button
    var marked = document.querySelector('[data-sound-toggle][data-src]');
    audio.src = marked ? marked.getAttribute('data-src') : SRC;
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    // the bars dance only while sound is actually coming out
    audio.addEventListener('playing', function () { sounding = true; paint(); announce(); });
    audio.addEventListener('pause', function () { sounding = false; paint(); announce(); });
    document.body.appendChild(audio);
    return audio;
  }

  // linear ramp — the Web Audio API would be smoother but this needs no
  // context juggling and the ear cannot tell over 900ms
  function fadeTo(target, done) {
    var a = getAudio();
    var from = a.volume;
    var start = performance.now();
    clearInterval(fadeTimer);
    fadeTimer = setInterval(function () {
      var t = Math.min(1, (performance.now() - start) / FADE);
      a.volume = from + (target - from) * t;
      if (t === 1) { clearInterval(fadeTimer); if (done) done(); }
    }, 25);
  }

  // Other parts of the page can follow the music (the "secret" equalizer
  // on the about page): window.miscSound.sounding, and a soundchange event.
  window.miscSound = { sounding: false };
  function announce() {
    window.miscSound.sounding = sounding;
    window.dispatchEvent(new CustomEvent('soundchange', { detail: { sounding: sounding } }));
  }

  function paint() {
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('aria-label', playing ? 'Pause ambient music' : 'Play ambient music');
      btn.classList.toggle('is-sounding', sounding);
    });
  }

  function play() {
    playing = true;
    paint();
    var p = getAudio().play();
    if (p && p.catch) p.catch(function () { playing = false; paint(); });
    fadeTo(VOLUME);
  }

  function silence() {
    playing = false;
    paint();
    fadeTo(0, function () { if (audio && !playing) audio.pause(); });
  }

  function init() {
    buttons = Array.prototype.slice.call(document.querySelectorAll('[data-sound-toggle]'));
    if (!buttons.length) return;
    paint();

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { if (playing) silence(); else play(); });
    });

    // don't keep playing into a tab nobody is looking at
    document.addEventListener('visibilitychange', function () {
      if (!playing || !audio) return;
      if (document.hidden) audio.pause();
      else audio.play().catch(function () {});
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
