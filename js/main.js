// AI顧問サービスのご提案 — スライド操作（scale フィット・送り・URL ハッシュ同期・ページ番号）
(function () {
  const slides = [...document.querySelectorAll('.slide')];
  const total = slides.length;
  let cur = 0;
  const pad = n => String(n).padStart(2, '0');

  // ページ番号（表紙・締めは除く）
  slides.forEach((s, i) => {
    if (s.dataset.nopno !== undefined) return;
    const el = document.createElement('div');
    el.className = 'pno';
    el.textContent = pad(i + 1) + ' / ' + pad(total);
    s.appendChild(el);
  });

  const clamp = i => Math.max(0, Math.min(total - 1, i));
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    slides.forEach(el => (el.style.transform = `scale(${s})`));
  }
  function show(i) {
    cur = clamp(i);
    slides.forEach((s, idx) => s.classList.toggle('active', idx === cur));
    history.replaceState(null, '', '#' + (cur + 1));
    fit();
  }
  function setCoverRule() {
    const t = document.getElementById('coverTitle');
    const r = document.getElementById('coverRule');
    if (t && r) r.style.width = t.offsetWidth + 'px';
  }

  addEventListener('resize', fit);
  addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); show(cur + 1); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); show(cur - 1); }
  });
  // スワイプ（左へ＝次、右へ＝前）。スワイプ直後のクリックは無視する
  let tx = null, ty = null, swiped = false;
  addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { tx = null; return; }
    tx = e.touches[0].clientX; ty = e.touches[0].clientY; swiped = false;
  }, { passive: true });
  addEventListener('touchend', e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    tx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      show(dx < 0 ? cur + 1 : cur - 1);
    }
  }, { passive: true });
  addEventListener('click', e => {
    if (swiped) { swiped = false; return; }
    if (e.clientX < innerWidth * 0.25) show(cur - 1); else show(cur + 1);
  });
  addEventListener('hashchange', () => {
    const n = parseInt(location.hash.slice(1), 10);
    if (!isNaN(n) && n - 1 !== cur) show(n - 1);
  });
  document.fonts.ready.then(setCoverRule);

  const start = parseInt((location.hash || '#1').slice(1), 10);
  show(isNaN(start) ? 0 : start - 1);
})();
