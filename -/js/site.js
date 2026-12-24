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
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.gallery a');
    if (!a) return;
    e.preventDefault();
    links = Array.prototype.slice.call(a.parentNode.querySelectorAll('a'));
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
