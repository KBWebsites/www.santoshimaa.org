// Photo lightbox: any link inside .gallery opens in a dialog.
(function () {
  var box = document.querySelector('.lightbox');
  if (!box || !box.showModal) return;
  var img = box.querySelector('img');
  var prev = box.querySelector('.lb-prev');
  var next = box.querySelector('.lb-next');
  var caption = box.querySelector('.lb-caption');
  var links = [];
  var at = 0;
  var step = 1;

  function show(i) {
    if (links.length > 1 && i !== at) step = i < at ? -1 : 1;
    at = (i + links.length) % links.length;
    img.src = links[at].href;
    img.alt = links[at].querySelector('img').alt;
    // Small pictures that state their size are shown up to twice as large.
    var w = +links[at].dataset.w, h = +links[at].dataset.h;
    var s = w && Math.min(2, innerWidth * .94 / w, innerHeight * .9 / h);
    img.style.width = s ? Math.floor(w * s) + 'px' : '';
    img.style.height = s ? Math.floor(h * s) + 'px' : '';
    // "2026 · 3 / 8" within a labelled grid; otherwise the place in the whole set.
    var grid = links[at].closest('[data-label]');
    var mates = grid ? Array.prototype.slice.call(grid.querySelectorAll('a')) : links;
    caption.textContent = (grid ? grid.dataset.label + ' \u00B7 ' : '') + (mates.indexOf(links[at]) + 1) + ' / ' + mates.length;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.gallery a');
    if (!a) return;
    e.preventDefault();
    links = Array.prototype.slice.call((a.closest('.photo-set') || a.parentNode).querySelectorAll('a'));
    show(links.indexOf(a));
    step = 1;
    box.showModal();
    box.focus();
  });

  // Once a photo is in, fetch the one the visitor is heading for.
  img.addEventListener('load', function () {
    if (links.length > 1) new Image().src = links[(at + step + links.length) % links.length].href;
  });
  prev.addEventListener('click', function () { show(at - 1); });
  next.addEventListener('click', function () { show(at + 1); });
  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('close', function () { img.removeAttribute('src'); });
  // Swipe left or right on a touch screen.
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { prev.focus(); show(at - 1); }
    if (e.key === 'ArrowRight') { next.focus(); show(at + 1); }
  });
})();

// The temple bell in the masthead: it swings, and rings with a struck-bell sound made on the spot.
(function () {
  var ctx, out, hall, rest;
  // The overtones of a brass bell as [pitch against the struck note, loudness, seconds of ring].
  var tones = [[.5, .3, 7], [1, .5, 5.5], [1.183, .3, 4.2], [1.506, .16, 3.2], [2, .46, 3.6],
    [2.514, .15, 2.4], [2.662, .19, 2.2], [3.011, .12, 1.7], [4.166, .08, 1.2], [5.43, .05, .7]];

  function noise(seconds, shape) {
    var n = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i / n);
    return buf;
  }

  // Wake the sound system, building it on first use. False where there is none.
  function wake() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = .4;
      out.connect(ctx.destination);
      // A stone room around the bell: fading noise used as an echo.
      hall = ctx.createConvolver();
      hall.buffer = noise(2.6, function (x) { return Math.exp(-6.9 * x); });
      var wet = ctx.createGain();
      wet.gain.value = .3;
      hall.connect(wet).connect(out);
    }
    if (ctx.state === 'suspended') ctx.resume();
    // Let the sound system sleep again once the sound has died away.
    clearTimeout(rest);
    rest = setTimeout(function () { ctx.suspend(); }, 9000);
    return true;
  }

  // A burst of noise through a filter. `gain(g.gain, t, f.frequency)` shapes
  // it over time; `grit` makes the noise grainy, like something being scraped.
  function hiss(t, seconds, type, hz, q, gain, grit) {
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), level = 1;
    src.buffer = noise(seconds, function () {
      if (grit && Math.random() < .004) level = .15 + Math.random() * .85;
      return level;
    });
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    gain(g.gain, t, f.frequency);
    src.connect(f).connect(g).connect(out);
    src.start(t);
  }

  // The diya being lit with a matchstick: the head rasps along the box, flares
  // with a bright hiss, and settles into a small flame.
  window.kindle = function () {
    if (!wake()) return;
    var t = ctx.currentTime + .01;
    // The scrape: a quarter second of gritty, rising rasp.
    hiss(t, .3, 'bandpass', 2600, .8, function (g, t, hz) {
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(.7, t + .03);
      g.setValueAtTime(.7, t + .2);
      g.linearRampToValueAtTime(0, t + .27);
      hz.linearRampToValueAtTime(4800, t + .24);
    }, true);
    // The flare: the head catches with a sharp, bright fsshh that dies away.
    hiss(t + .22, 1.2, 'highpass', 1800, .5, function (g, t, hz) {
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(1, t + .025);
      g.setTargetAtTime(.22, t + .04, .07);
      g.setTargetAtTime(0, t + .3, .22);
      hz.setTargetAtTime(700, t + .05, .3);
    });
    // The body of the new flame under the hiss.
    hiss(t + .23, 1, 'lowpass', 900, .7, function (g, t) {
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(.45, t + .04);
      g.setTargetAtTime(0, t + .08, .2);
    });
  };

  function ring() {
    if (!wake()) return;
    var t = ctx.currentTime + .01, strike = ctx.createGain();
    strike.connect(out);
    strike.connect(hall);
    tones.forEach(function (p) {
      // Two voices a fraction of a hertz apart give bronze its slow shimmer.
      var hz = 587.3 * p[0], apart = .35 + p[0] * .22;
      [-apart, apart].forEach(function (off) {
        var osc = ctx.createOscillator(), g = ctx.createGain();
        osc.frequency.value = hz + off;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(p[1] * .5, t + .003);
        g.gain.setTargetAtTime(0, t + .003, p[2] / 5);
        osc.connect(g).connect(strike);
        osc.start(t);
        osc.stop(t + p[2] * 1.25 + .1);
      });
    });
    // The clapper landing: a few hundredths of a second of bright noise.
    var hit = ctx.createBufferSource(), band = ctx.createBiquadFilter(), hg = ctx.createGain();
    hit.buffer = noise(.06, function () { return 1; });
    band.type = 'bandpass';
    band.frequency.value = 3200;
    band.Q.value = .9;
    hg.gain.setValueAtTime(.22, t);
    hg.gain.setTargetAtTime(0, t, .006);
    hit.connect(band).connect(hg).connect(strike);
    hit.start(t);
  }
  document.addEventListener('click', function (e) {
    var bell = e.target.closest && e.target.closest('.bell');
    if (!bell) return;
    ring();
    bell.classList.remove('ringing');
    void bell.offsetWidth;
    bell.classList.add('ringing');
  });
})();

// Copy text and show the button's "copied" label for a moment.
function copyText(button, text) {
  return navigator.clipboard.writeText(text).then(function () {
    button.classList.add('done');
    return new Promise(function (r) { setTimeout(r, 2000); });
  }).then(function () { button.classList.remove('done'); }).catch(function () {});
}

// Share: the menu beside the title sends the page to the device's share
// sheet, copies its link, or opens the print dialog to save it as a PDF.
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-share]');
  var menu = b && b.closest('.share');
  document.querySelectorAll('.share[open]').forEach(function (m) {
    if (m !== menu && !m.contains(e.target)) m.open = false;
  });
  if (!b) return;
  var here = document.querySelector('link[rel="canonical"]'), url = here ? here.href : location.href;
  if (b.dataset.share === 'copy') {
    return copyText(b, url).then(function () { menu.open = false; });
  }
  menu.open = false;
  if (b.dataset.share === 'pdf') window.print();
  else navigator.share({ title: document.title, text: document.title, url: url }).catch(function () {});
});

// Donate: copy the UPI ID, and save the QR code. The share sheet can put the
// picture in the photo gallery, where UPI apps look for it; a browser that
// cannot share files follows the link and downloads it.
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-copy], [data-save-image]');
  if (!b) return;
  if (b.dataset.copy) {
    if (navigator.clipboard) copyText(b, b.dataset.copy);
    return;
  }
  function png(data) { return { files: [new File([data], b.download, { type: 'image/png' })] }; }
  if (!navigator.canShare || !navigator.canShare(png(''))) return;
  e.preventDefault();
  fetch(b.href).then(function (r) { return r.blob(); }).then(function (data) {
    return navigator.share(png(data));
  }).catch(function (err) {
    if (err.name !== 'AbortError') location.href = b.href;
  });
});

// Small delights: glints in the chunari, petals when the bell rings, a diya to
// light, and a greeting on Fridays, the day of Maa's vrat.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var friday = new Date().getDay() === 5;
  function rand(a, b) { return a + Math.random() * (b - a); }

  // Glints keep to the sides, clear of the name. Fridays get twice as many.
  var sky = document.querySelector('.twinkles');
  if (sky && !calm) {
    for (var i = 0; i < (friday ? 32 : 16); i++) {
      var s = document.createElement('i');
      s.style.cssText = 'left:' + (i % 2 ? rand(73, 98) : rand(1, 26)) + '%;top:' + rand(8, 92) + '%;--s:' +
        rand(6, 14) + 'px;--d:' + rand(2.4, 5.5) + 's;--w:-' + rand(0, 5) + 's';
      sky.appendChild(s);
    }
  }
  var note = document.querySelector('.friday');
  if (note && friday) note.hidden = false;

  // One ring drops a handful of petals; three rings in a row, a shower.
  var layer, rings = [], hues = ['#f28c0f', '#fbc531', '#f5a300', '#e2571e', '#ffd76a'];
  function shower(n) {
    if (calm) return;
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'petals';
      layer.setAttribute('aria-hidden', 'true');
      layer.addEventListener('animationend', function (e) { e.target.remove(); });
      document.body.appendChild(layer);
    }
    while (n--) {
      var p = document.createElement('i');
      p.style.cssText = 'left:' + rand(0, 100) + '%;--z:' + rand(9, 17) + 'px;--dx:' + rand(-14, 14) + 'vw;--r:' +
        rand(-540, 540) + 'deg;--t:' + rand(2.6, 5) + 's;--w:' + rand(0, .9) + 's;--c:' + hues[Math.floor(rand(0, hues.length))];
      layer.appendChild(p);
    }
  }
  document.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('.bell'))) return;
    var now = Date.now();
    rings = rings.filter(function (t) { return now - t < 4000; });
    rings.push(now);
    if (rings.length < 3) return shower(22);
    rings = [];
    shower(80);
  });

  var diya = document.querySelector('.diya'), today = new Date().toDateString();
  function light(on) {
    diya.classList.toggle('lit', on);
    diya.setAttribute('aria-pressed', on);
  }
  if (diya) {
    try { light(localStorage.getItem('diya') === today); } catch (e) {}
    diya.addEventListener('click', function () {
      var on = !diya.classList.contains('lit');
      light(on);
      diya.classList.toggle('burning', on);  // only a tap burns the hint away
      if (on) window.kindle();
      try { if (on) localStorage.setItem('diya', today); else localStorage.removeItem('diya'); } catch (e) {}
    });
  }
})();

(function () {
  var root = document.documentElement;

  // Language switch: show Hindi or English, and remember the choice.
  function mark() {
    var bar = document.querySelector('.lang-switch');
    if (!bar) return;
    bar.hidden = false;
    document.querySelectorAll('.share').forEach(function (m) {
      m.hidden = false;
      m.querySelector('[data-share="send"]').hidden = !navigator.share;
      m.querySelector('[data-share="copy"]').hidden = !navigator.clipboard;
    });
    document.title = document.querySelector('title').getAttribute('data-' + root.dataset.lang);
    bar.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.setLang === root.dataset.lang);
    });
    var dark = root.dataset.theme === 'dark';
    bar.querySelector('.theme').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  // Dark mode follows the device until the visitor picks one here.
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.theme')) return;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (err) {}
    mark();
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-set-lang]');
    if (!b) return;
    root.dataset.lang = root.lang = b.dataset.setLang;
    try { localStorage.setItem('lang', b.dataset.setLang); } catch (err) {}
    mark();
  });

  // What is playing. Links change the page without reloading it, so while
  // something plays the page that holds the player is parked out of sight
  // and the sound carries on. A small dock shows it and leads back.
  var media = null;   // { main, html or text, paused, at, length, toggle(), stop(), seek(fraction) }
  var parked = null;  // { main, path }
  var path = location.pathname;
  var dock = document.createElement('div');
  dock.className = 'dock no-print';
  dock.hidden = true;
  dock.innerHTML = '<button type="button" class="dock-toggle"></button><a class="dock-title"></a>' +
    '<span class="dock-time"></span><button type="button" class="dock-stop" aria-label="Stop">&times;</button>' +
    '<span class="dock-seek"><i></i></span>';
  document.body.appendChild(dock);
  var dockToggle = dock.firstChild, dockTitle = dockToggle.nextSibling, dockTime = dockTitle.nextSibling;
  var dockSeek = dock.lastChild, dockSecond = -1;

  function clock(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  // How far along the sound is: called by whatever is playing as it moves.
  function tick(m) {
    if (m !== media || dock.hidden || !m.length) return;
    dockSeek.firstChild.style.width = 100 * m.at / m.length + '%';
    var now = Math.floor(m.at);
    if (now !== dockSecond) { dockSecond = now; dockTime.textContent = clock(now) + ' / ' + clock(m.length); }
  }

  function showDock() {
    var on = !!(media && parked && parked.main === media.main);
    dock.hidden = !on;
    root.classList.toggle('has-dock', on);
    if (!on) return;
    dockTitle.href = parked.path;
    if (media.html) dockTitle.innerHTML = media.html; else dockTitle.textContent = media.text;
    dockToggle.classList.toggle('is-playing', !media.paused);
    dockToggle.setAttribute('aria-label', media.paused ? 'Play' : 'Pause');
    if (!media.length) { dockTime.textContent = ''; dockSeek.firstChild.style.width = 0; }
    dockSecond = -1;
    tick(media);
  }
  function drop(m) {
    if (parked && parked.main === m.main) { parked.main.remove(); parked = null; }
  }
  function claim(m) {
    var was = media;
    media = m;
    if (was && was !== m) { was.stop(); if (was.main !== m.main) drop(was); }
    showDock();
  }
  function release(m) {
    if (media !== m) return;
    media = null;
    m.stop();
    drop(m);
    showDock();
  }
  dockToggle.addEventListener('click', function () { if (media) media.toggle(); });
  dock.querySelector('.dock-stop').addEventListener('click', function () { if (media) release(media); });
  dockSeek.addEventListener('click', function (e) {
    var r = dockSeek.getBoundingClientRect();
    if (media && media.length) media.seek((e.clientX - r.left) / r.width);
  });

  // Playlists: play a track in the page, show progress, then go on to the next.
  function playlists(main) {
    var links = main.querySelectorAll('.track-play');
    if (!links.length) return;
    var audio = new Audio();
    var bar = document.createElement('span');
    bar.className = 'track-bar';
    bar.appendChild(document.createElement('i'));
    var row = null;
    var time = null;
    var total = '';
    var second = -1;
    var home = main.dataset.path || path;
    var me = { main: main, paused: false, toggle: toggle, stop: stop,
      seek: function (f) { audio.currentTime = audio.duration * f; } };
    function state(name) { row.classList.remove('playing', 'paused'); if (name) row.classList.add(name); }
    function reset() { state(''); time.textContent = total; }
    function toggle() { if (audio.paused) audio.play(); else audio.pause(); }
    // What is playing is noted for this tab, so a reload can take it up again.
    function keep() {
      if (!row) return;
      try {
        sessionStorage.setItem('playing', JSON.stringify({ path: home, at: audio.currentTime, paused: audio.paused,
          href: row.querySelector('.track-play').getAttribute('href') }));
      } catch (e) {}
    }
    function held() { me.paused = true; if (row) state('paused'); showDock(); }
    function stop() {
      audio.pause();
      if (row) { reset(); bar.remove(); row = null; }
      try { sessionStorage.removeItem('playing'); } catch (e) {}
    }
    function start(link, at, quiet) {
      if (row) reset();
      row = link.parentNode;
      time = row.querySelector('.track-time');
      total = time.textContent;
      second = -1;
      bar.firstChild.style.width = 0;
      row.insertBefore(bar, row.querySelector('.track-words'));
      me.html = link.innerHTML;
      me.at = me.length = 0;
      claim(me);
      audio.src = link.href;
      if (at) audio.currentTime = at;
      // A browser may refuse to start sound by itself after a reload: then it waits, paused.
      if (quiet) held(); else audio.play().catch(held);
    }
    main.resume = function (s) {
      var link = main.querySelector('.track-play[href="' + s.href + '"]');
      if (link) start(link, s.at, s.paused);
      return !!link;
    };
    links.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        if (link.parentNode !== row) start(link); else toggle();
      });
    });
    bar.addEventListener('click', function (e) {
      var r = bar.getBoundingClientRect();
      if (audio.duration) audio.currentTime = audio.duration * (e.clientX - r.left) / r.width;
    });
    audio.addEventListener('play', function () { me.paused = false; state('playing'); showDock(); keep(); });
    audio.addEventListener('pause', function () { held(); keep(); });
    audio.addEventListener('timeupdate', function () {
      if (!row || !audio.duration) return;
      me.at = audio.currentTime;
      me.length = audio.duration;
      tick(me);
      bar.firstChild.style.width = 100 * audio.currentTime / audio.duration + '%';
      var now = Math.floor(audio.currentTime);
      if (now !== second) { second = now; time.textContent = clock(now) + ' / ' + total; keep(); }
    });
    audio.addEventListener('ended', function () {
      var next = row.nextElementSibling && row.nextElementSibling.querySelector('.track-play');
      if (next) start(next);
      else release(me);
    });
  }

  // SoundCloud players report when they play, so they can carry on too.
  var scScript = null;
  function soundcloud(main) {
    var frames = main.querySelectorAll('iframe[src*="soundcloud.com"]');
    if (!frames.length) return;
    function bind() {
      frames.forEach(function (frame) {
        var w = window.SC.Widget(frame);
        var me = { main: main, text: 'SoundCloud', paused: true,
          toggle: function () { w.toggle(); }, stop: function () { w.pause(); },
          seek: function (f) { w.seekTo(me.length * 1000 * f); } };
        // The player only hears requests made once it is ready.
        var bound = false;
        w.bind(window.SC.Widget.Events.READY, function () {
          if (bound) return;
          bound = true;
          w.bind(window.SC.Widget.Events.PLAY, function () {
            me.paused = false;
            claim(me);
            w.getCurrentSound(function (s) { if (s && s.title) { me.text = s.title; showDock(); } });
            w.getDuration(function (ms) { me.length = ms / 1000; });
          });
          w.bind(window.SC.Widget.Events.PLAY_PROGRESS, function (p) { me.at = p.currentPosition / 1000; tick(me); });
          w.bind(window.SC.Widget.Events.PAUSE, function () { me.paused = true; showDock(); });
        });
      });
    }
    if (window.SC && window.SC.Widget) return bind();
    if (!scScript) {
      scScript = document.createElement('script');
      scScript.src = 'https://w.soundcloud.com/player/api.js';
      document.head.appendChild(scScript);
    }
    scScript.addEventListener('load', bind);
  }

  // Everything that belongs to one page's content.
  function setup(main) {
    // Events and Bhajans: mark the section on screen in the row of chips, and
    // keep its chip in view. The section is the last one to have passed a
    // line two fifths of the way down the window.
    var bar = main.querySelector('.years-stick');
    if (bar) {
      var chips = Array.prototype.slice.call(bar.querySelectorAll('a'));
      var marks = chips.map(function (a) { return main.querySelector(a.hash); });
      var current = -1, queued = false;
      var place = function () {
        queued = false;
        if (!main.isConnected) return window.removeEventListener('scroll', follow);
        if (main.classList.contains('parked')) return;
        var line = window.innerHeight * .4, now = 0;
        marks.forEach(function (m, n) { if (m && m.getBoundingClientRect().top < line) now = n; });
        // At the foot of the page the last sections can never reach the line.
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) now = marks.length - 1;
        if (now === current) return;
        current = now;
        chips.forEach(function (a, n) {
          if (n !== now) return a.removeAttribute('aria-current');
          a.setAttribute('aria-current', 'true');
          bar.scrollLeft += a.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - a.offsetWidth) / 2;
        });
      };
      var follow = function () { if (!queued) { queued = true; requestAnimationFrame(place); } };
      window.addEventListener('scroll', follow, { passive: true });
      place();
    }
    // Guest book: show each message's date in words.
    var times = main.querySelectorAll('#comments time');
    if (times.length) {
      var words = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
      times.forEach(function (t) {
        var d = new Date(t.getAttribute('datetime'));
        if (!isNaN(d)) t.textContent = words.format(d);
      });
    }
    playlists(main);
    soundcloud(main);
    // Lyrics: the Lyrics link opens the words under its track.
    main.querySelectorAll('.track-words').forEach(function (words) {
      var link = words.parentNode.querySelector('a.track-lyrics');
      link.setAttribute('role', 'button');
      link.setAttribute('aria-expanded', 'false');
      link.addEventListener('click', function (e) {
        e.preventDefault();
        words.hidden = !words.hidden;
        link.setAttribute('aria-expanded', String(!words.hidden));
      });
    });
    // An old /lyrics/ address lands here with the song named in the hash.
    var named = /^#lyrics-[\w-]+$/.test(location.hash) && main.querySelector('a.track-lyrics[href="' + location.hash + '"]');
    if (named) { named.click(); named.parentNode.scrollIntoView(); }
  }

  function shown() { return document.querySelector('main.content:not(.parked)'); }

  // Change page without reloading: swap the header, the menu and the content.
  // Pages are fetched ahead of the click and kept, so the swap has nothing to wait for.
  // A kept page is good for ten minutes, as long as the server lets browsers keep one.
  var pages = {};
  function page(pathname) {
    var kept = pages[pathname];
    if (kept && Date.now() - kept.at < 6e5) return kept.html;
    var html = fetch(pathname).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    });
    html.catch(function () { delete pages[pathname]; });
    pages[pathname] = { at: Date.now(), html: html };
    return html;
  }
  function local(a) {
    return a && !a.target && !a.hasAttribute('download') && a.origin === location.origin && a.pathname.slice(-1) === '/';
  }
  function ahead(a) {
    if (local(a) && a.pathname !== path) page(a.pathname).catch(function () {});
  }
  function warm(e) { ahead(e.target.closest && e.target.closest('a[href]')); }
  document.addEventListener('pointerover', warm);
  document.addEventListener('focusin', warm);
  // Once the page is settled, fetch the menu's pages too, unless the visitor is saving data.
  var net = navigator.connection || {};
  if (!net.saveData && !/2g/.test(net.effectiveType || '')) {
    var menu = function () { document.querySelectorAll('.nav a[href]').forEach(ahead); };
    if (window.requestIdleCallback) requestIdleCallback(menu, { timeout: 3000 }); else setTimeout(menu, 2000);
  }

  var trip = 0;
  function go(url, push) {
    var mine = ++trip;
    page(url.pathname).then(function (html) {
      if (mine !== trip) return;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var fresh = doc.querySelector('main.content');
      if (!fresh) throw new Error('not a page');
      var old = shown();
      var back = parked && parked.path === url.pathname;
      var next = back ? parked.main : fresh;
      // A parked page stays where it is: moving a SoundCloud player reloads it.
      if (back) parked = null; else old.parentNode.insertBefore(next, old);
      if (media && media.main === old) {
        parked = { main: old, path: path };
        old.classList.add('parked');
        old.removeAttribute('id');
      } else {
        old.remove();
      }
      next.classList.remove('parked');
      next.id = 'content';
      document.querySelector('.masthead').replaceWith(doc.querySelector('.masthead'));
      document.querySelector('.nav').replaceWith(doc.querySelector('.nav'));
      document.getElementById('nav-toggle').checked = false;
      // The page's own title, description and address.
      var own = 'title, meta[name="description"], meta[property^="og:"], link[rel="canonical"]';
      var theirs = doc.querySelectorAll(own);
      document.querySelectorAll(own).forEach(function (el, i) { if (theirs[i]) el.replaceWith(theirs[i]); });
      if (push) history.pushState(null, '', url.href);
      path = url.pathname;
      if (!back) setup(next);
      mark();
      showDock();
      var target = url.hash && document.getElementById(url.hash.slice(1));
      if (target) target.scrollIntoView(); else if (push) scrollTo(0, 0);
      if (window.ga) window.ga('send', 'pageview', path);
    }).catch(function () { location.href = url.href; });
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!local(a)) return;
    if (a.pathname === path) {
      if (!a.hash) { e.preventDefault(); scrollTo(0, 0); }
      return;
    }
    e.preventDefault();
    go(new URL(a.href), true);
  });
  addEventListener('popstate', function () {
    if (location.pathname !== path) go(new URL(location.href), false);
  });

  setup(shown());
  mark();

  // After a reload, take up the track this tab was playing. If it belongs to
  // another page, that page is fetched and parked so the dock has its player.
  var last = null;
  try { last = JSON.parse(sessionStorage.getItem('playing')); } catch (e) {}
  if (last && last.path === path) {
    if (shown().resume) shown().resume(last);
  } else if (last) {
    page(last.path).then(function (html) {
      var fresh = new DOMParser().parseFromString(html, 'text/html').querySelector('main.content');
      if (!fresh || media || parked) return;
      fresh.classList.add('parked');
      fresh.removeAttribute('id');
      fresh.dataset.path = last.path;
      shown().after(fresh);
      setup(fresh);
      parked = { main: fresh, path: last.path };
      if (!fresh.resume || !fresh.resume(last)) { fresh.remove(); parked = null; }
    }).catch(function () {});
  }
})();
