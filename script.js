{
  const WA = '27728041300';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  $('#yr').textContent = new Date().getFullYear();

  /* Mobile menu */
  const menu = $('#menu'), burger = $('#burger');
  burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));

  /* Reveal on scroll */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => rio.observe(el));

  /* Videos: play muted while on screen, tap for sound */
  const reels = $$('.reel');
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target.querySelector('video');
    if (e.isIntersecting) { if (!v.dataset.user) v.play().catch(() => {}); } else { v.pause(); }
  }), { threshold: .55 });
  reels.forEach(r => {
    vio.observe(r);
    r.addEventListener('click', () => {
      const v = r.querySelector('video');
      v.dataset.user = 1;
      if (v.paused || v.muted) {
        reels.forEach(o => { if (o !== r) { const ov = o.querySelector('video'); ov.muted = true; } });
        v.muted = false; v.play().catch(() => {}); r.setAttribute('aria-pressed', 'true');
      } else { v.pause(); r.setAttribute('aria-pressed', 'false'); }
    });
  });
  const strip = $('#reels');
  $('#rNext').addEventListener('click', () => strip.scrollBy({ left: strip.clientWidth * .8, behavior: 'smooth' }));
  $('#rPrev').addEventListener('click', () => strip.scrollBy({ left: -strip.clientWidth * .8, behavior: 'smooth' }));

  /* Gallery filter + show more */
  const tiles = $$('.tile'); let filter = 'all', expanded = false; const LIMIT = 16;
  const apply = () => {
    let n = 0;
    tiles.forEach(t => { const match = filter === 'all' || t.dataset.tag === filter; const show = match && (expanded || filter !== 'all' || n < LIMIT); if (match) n++; t.hidden = !show; });
    $('#moreBtn').parentElement.hidden = expanded || filter !== 'all';
  };
  $$('.chip').forEach(c => c.addEventListener('click', () => { $$('.chip').forEach(x => x.classList.toggle('on', x === c)); filter = c.dataset.f; apply(); }));
  $('#moreBtn').addEventListener('click', () => { expanded = true; apply(); });
  apply();

  /* Lightbox */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'); let cur = 0;
  const vis = () => tiles.filter(t => !t.hidden);
  const show = i => { const v = vis(); cur = (i + v.length) % v.length; const im = v[cur].querySelector('img'); lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = v[cur].dataset.cap; };
  tiles.forEach(t => t.addEventListener('click', () => { show(vis().indexOf(t)); lb.classList.add('open'); $('#lbClose').focus(); }));
  const close = () => lb.classList.remove('open');
  $('#lbClose').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', () => show(cur - 1));
  $('#lbNext').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });

  /* Book buttons on price cards pre-select the style */
  $$('[data-book]').forEach(b => b.addEventListener('click', () => { $('#fStyle').value = b.dataset.book; }));

  /* Copy account number */
  $('#copyAcc').addEventListener('click', async () => {
    const b = $('#copyAcc');
    try { await navigator.clipboard.writeText('2516587968'); b.textContent = 'Copied ✓'; }
    catch (err) { const r = document.createRange(); r.selectNodeContents($('#accNo')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); b.textContent = 'Selected: press copy'; }
    setTimeout(() => b.textContent = 'Copy account number', 2500);
  });

  /* Booking form -> WhatsApp */
  const d = new Date(); $('#fDate').min = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  $('#bookForm').addEventListener('submit', e => {
    e.preventDefault();
    for (const id of ['fDate', 'fName', 'fPhone']) { const el = $('#' + id); if (!el.value.trim()) { el.focus(); el.reportValidity && el.reportValidity(); return; } }
    const nice = new Date($('#fDate').value + 'T12:00').toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' });
    if (!$('#fAgree').checked) { $('#fAgree').focus(); $('#fMsg').textContent = 'Please tick the box to agree to the booking rules.'; return; }
    const note = $('#fNote').value.trim();
    const msg = `Hi Zaza! I'd like to book: *${$('#fStyle').value}*\nDate: ${nice} (${$('#fTime').value})\nName: ${$('#fName').value.trim()}\nNumber: ${$('#fPhone').value.trim()}` + (note ? `\nNotes: ${note}` : '') + `\n\nI agree to the booking rules: 50% deposit (non-refundable if I don't come), I'll come alone, card only.`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    $('#fMsg').textContent = 'WhatsApp opened. Press send there to finish your booking.';
  });
}
