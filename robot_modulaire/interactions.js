const photoDialog = document.createElement('dialog');
photoDialog.className = 'photo-dialog';
photoDialog.setAttribute('aria-label', 'Photo du projet agrandie');
photoDialog.innerHTML = '<button class="photo-dialog-close" type="button" aria-label="Fermer la photo">Fermer ✕</button><figure><img alt=""><figcaption></figcaption></figure>';
document.body.append(photoDialog);
const enlargedPhoto = photoDialog.querySelector('img');
const enlargedCaption = photoDialog.querySelector('figcaption');
const closePhoto = () => photoDialog.close();
photoDialog.querySelector('.photo-dialog-close').addEventListener('click', closePhoto);
photoDialog.addEventListener('click', event => { if (event.target === photoDialog) closePhoto(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && photoDialog.open) closePhoto(); });
document.querySelectorAll('.gallery img, .report-photos img').forEach(image => {
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', `${image.alt} — agrandir`);
  const open = () => {
    enlargedPhoto.src = image.currentSrc || image.src;
    enlargedPhoto.alt = image.alt;
    enlargedCaption.textContent = image.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
    photoDialog.showModal();
  };
  image.addEventListener('click', open);
  image.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
});

// Observe each step card independently. A viewport check covers deep links and fast scrolls.
const revealTargets = document.querySelectorAll('.section-head, .module, .model-info, .card, .photo, .story-card, .result, .report-photos figure, .author');
const revealList = [...revealTargets];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen = window.matchMedia('(max-width: 767px)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  revealList.forEach((element, index) => {
    element.classList.add('reveal-on-scroll');
    element.style.setProperty('--reveal-delay', `${smallScreen ? (index % 2) * 40 : (index % 4) * 80}ms`);
  });
  const makeVisible = element => {
    element.classList.add('is-visible');
    setTimeout(() => element.classList.remove('reveal-on-scroll', 'is-visible'), 1000);
  };
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { makeVisible(entry.target); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -12px 0px' });
  revealList.forEach(element => revealObserver.observe(element));
  const revealVisibleNow = () => revealList.forEach(element => {
    if (!element.classList.contains('reveal-on-scroll') || element.classList.contains('is-visible')) return;
    const rect = element.getBoundingClientRect();
    const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
    if (visible > 0 && visible / Math.max(rect.height, 1) >= 0.12) makeVisible(element);
  });
  revealVisibleNow();
  let revealFrame = false;
  window.addEventListener('scroll', () => { if (!revealFrame) { revealFrame = true; requestAnimationFrame(() => { revealVisibleNow(); revealFrame = false; }); } }, { passive: true });
  window.addEventListener('hashchange', revealVisibleNow);
} else {
  revealList.forEach(element => element.classList.add('is-visible'));
}

const glassHeader = document.querySelector('.site-header, .bar');
if (glassHeader) { let glassQueued = false; const updateGlass = () => { glassHeader.classList.toggle('is-scrolled', window.scrollY > 8); glassQueued = false; }; window.addEventListener('scroll', () => { if (!glassQueued) { glassQueued = true; requestAnimationFrame(updateGlass); } }, { passive: true }); updateGlass(); }

// Each module animation plays once when it comes into view, then on demand.
document.querySelectorAll('.anim-box').forEach(box => {
  const video = box.querySelector('video');
  const play = () => { video.currentTime = 0; video.play().catch(() => {}); };
  box.querySelector('.replay').addEventListener('click', play);
  if (reducedMotion || !('IntersectionObserver' in window)) return;
  const once = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { play(); once.disconnect(); }
  }, { threshold: 0.6 });
  once.observe(video);
});
