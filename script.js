// Play muted clips only while they are on screen.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible = new Set();
const play = (v) => { if (!reduceMotion) v.play().catch(() => {}); };

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) { visible.add(target); play(target); }
    else { visible.delete(target); target.pause(); }
  }
}, { threshold: 0.4 });
document.querySelectorAll('video.auto').forEach((v) => observer.observe(v));

// Each viewer has tabs that share one player and one caption.
document.querySelectorAll('[data-viewer]').forEach((viewer) => {
  const tabs = [...viewer.querySelectorAll('[role=tab]')];
  const panel = viewer.querySelector('[role=tabpanel]');
  const player = viewer.querySelector('video');
  const caption = viewer.querySelector('.caption');

  function select(tab) {
    for (const t of tabs) {
      t.setAttribute('aria-selected', String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
    }
    const { clip, h, note } = tab.dataset;
    panel.setAttribute('aria-labelledby', tab.id);
    caption.textContent = note;
    player.height = h;
    player.poster = `assets/images/${clip}.jpg`;
    player.src = `assets/videos/${clip}.mp4`;
    if (visible.has(player)) play(player);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
});
