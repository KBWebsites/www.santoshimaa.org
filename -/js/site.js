// Photo lightbox: any link inside .gallery opens in a dialog.
(function () {
  var box = document.querySelector('.lightbox');
  if (!box || !box.showModal) return;
  var img = box.querySelector('img');
  var prev = box.querySelector('.lb-prev');
  var next = box.querySelector('.lb-next');
  var links = [];
  var at = 0;

  function show(i) {
    at = (i + links.length) % links.length;
    img.src = links[at].href;
    img.alt = links[at].querySelector('img').alt;
    // Small pictures that state their size are shown up to twice as large.
    var w = +links[at].dataset.w, h = +links[at].dataset.h;
    var s = w && Math.min(2, innerWidth * .94 / w, innerHeight * .9 / h);
    img.style.width = s ? Math.floor(w * s) + 'px' : '';
    img.style.height = s ? Math.floor(h * s) + 'px' : '';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.gallery a');
    if (!a) return;
    e.preventDefault();
    links = Array.prototype.slice.call((a.closest('.photo-set') || a.parentNode).querySelectorAll('a'));
    show(links.indexOf(a));
    box.showModal();
    box.focus();
  });

  prev.addEventListener('click', function () { show(at - 1); });
  next.addEventListener('click', function () { show(at + 1); });
  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('close', function () { img.removeAttribute('src'); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { prev.focus(); show(at - 1); }
    if (e.key === 'ArrowRight') { next.focus(); show(at + 1); }
  });
})();

// Guest book: show each message's date in words.
(function () {
  var times = document.querySelectorAll('#comments time');
  if (!times.length) return;
  var words = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  times.forEach(function (t) {
    var d = new Date(t.getAttribute('datetime'));
    if (!isNaN(d)) t.textContent = words.format(d);
  });
})();

// Language switch: show Hindi or English, and remember the choice.
(function () {
  var root = document.documentElement;
  var bar = document.querySelector('.lang-switch');
  if (!bar) return;
  var buttons = bar.querySelectorAll('button');
  function mark() {
    document.title = document.querySelector('title').getAttribute('data-' + root.dataset.lang);
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.setLang === root.dataset.lang); });
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      root.dataset.lang = root.lang = b.dataset.setLang;
      try { localStorage.setItem('lang', b.dataset.setLang); } catch (e) {}
      mark();
    });
  });
  bar.hidden = false;
  mark();
})();

// Save: open the print dialog, where the page can be saved as a PDF.
document.querySelectorAll('.save').forEach(function (b) {
  b.hidden = false;
  b.addEventListener('click', function () { window.print(); });
});

// Playlists: play a track in the page, show progress, then go on to the next.
(function () {
  var links = document.querySelectorAll('.track-play');
  if (!links.length) return;
  var audio = new Audio();
  var bar = document.createElement('span');
  bar.className = 'track-bar';
  bar.appendChild(document.createElement('i'));
  var row = null;
  var time = null;
  var total = '';
  var second = -1;
  function clock(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function state(name) { row.classList.remove('playing', 'paused'); if (name) row.classList.add(name); }
  function reset() { state(''); time.textContent = total; }
  function start(link) {
    if (row) reset();
    row = link.parentNode;
    time = row.querySelector('.track-time');
    total = time.textContent;
    second = -1;
    bar.firstChild.style.width = 0;
    row.insertBefore(bar, row.querySelector('.track-words'));
    audio.src = link.href;
    audio.play();
  }
  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      if (link.parentNode !== row) start(link);
      else if (audio.paused) audio.play();
      else audio.pause();
    });
  });
  bar.addEventListener('click', function (e) {
    var r = bar.getBoundingClientRect();
    if (audio.duration) audio.currentTime = audio.duration * (e.clientX - r.left) / r.width;
  });
  audio.addEventListener('play', function () { state('playing'); });
  audio.addEventListener('pause', function () { if (row) state('paused'); });
  audio.addEventListener('timeupdate', function () {
    if (!row || !audio.duration) return;
    bar.firstChild.style.width = 100 * audio.currentTime / audio.duration + '%';
    var now = Math.floor(audio.currentTime);
    if (now !== second) { second = now; time.textContent = clock(now) + ' / ' + total; }
  });
  audio.addEventListener('ended', function () {
    var next = row.nextElementSibling && row.nextElementSibling.querySelector('.track-play');
    if (next) start(next);
    else { reset(); bar.remove(); row = null; }
  });
})();

// Lyrics: the Lyrics link opens the words under its track instead of leaving the page.
document.querySelectorAll('.track-words').forEach(function (words) {
  var link = words.parentNode.querySelector('.track-words-link');
  link.setAttribute('role', 'button');
  link.setAttribute('aria-expanded', 'false');
  link.addEventListener('click', function (e) {
    e.preventDefault();
    words.hidden = !words.hidden;
    link.setAttribute('aria-expanded', String(!words.hidden));
  });
  // An old /lyrics/ address lands here with the song named in the hash.
  if (link.hash === location.hash && !document.querySelector('.track-words:not([hidden])')) {
    link.click();
    link.parentNode.scrollIntoView();
  }
});
