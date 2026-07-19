const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const typingEl = document.querySelector('.typing');
if (typingEl) {
  const text = typingEl.dataset.text;
  if (reduced) {
    typingEl.textContent = text;
  } else {
    let i = 0;
    (function type() {
      typingEl.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(type, 70);
    })();
  }
}

const reveals = document.querySelectorAll('.reveal');
if (reduced || !('IntersectionObserver' in window)) {
  reveals.forEach(el => el.classList.add('visible'));
} else {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => io.observe(el));
}
