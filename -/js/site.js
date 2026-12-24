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
document.querySelectorAll('#comments time').forEach(function (t) {
  var d = new Date(t.getAttribute('datetime'));
  if (!isNaN(d)) t.textContent = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
});

// Language switch: show Hindi or English, and remember the choice.
(function () {
  var root = document.documentElement;
  var bar = document.querySelector('.lang-switch');
  if (!bar) return;
  var buttons = bar.querySelectorAll('button');
  var title = document.querySelector('title');
  function mark() {
    if (title) document.title = title.getAttribute('data-' + root.dataset.lang);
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
  var total = '';
  function clock(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function time() { return row.querySelector('.track-time'); }
  function state(name) { row.classList.remove('playing', 'paused'); if (name) row.classList.add(name); }
  function start(link) {
    if (row) { state(''); time().textContent = total; }
    row = link.parentNode;
    total = time().textContent;
    bar.firstChild.style.width = 0;
    row.appendChild(bar);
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
  audio.addEventListener('pause', function () { state('paused'); });
  audio.addEventListener('timeupdate', function () {
    if (!audio.duration) return;
    bar.firstChild.style.width = 100 * audio.currentTime / audio.duration + '%';
    time().textContent = clock(audio.currentTime) + ' / ' + total;
  });
  audio.addEventListener('ended', function () {
    var next = row.nextElementSibling;
    if (next) start(next.querySelector('.track-play'));
    else { state(''); time().textContent = total; bar.remove(); row = null; }
  });
})();
