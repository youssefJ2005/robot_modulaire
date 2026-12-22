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

// Scroll reveals are progressive enhancement: without observation, nothing is hidden.
const revealTargets = document.querySelectorAll('.hero, .section-head, .model-info, .card, .photo, .session-steps, .story-card, .result, .report-photos, .pager');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal-on-scroll');
    element.style.setProperty('--reveal-delay', `${(window.matchMedia('(max-width: 767px)').matches ? (index % 2) * 40 : (index % 4) * 80)}ms`);
  });
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -24px 0px' });
  revealTargets.forEach(element => revealObserver.observe(element));
}

const robotHeroItems = document.querySelectorAll('.hero .eyebrow, .hero h1, .hero .lede, .hero .actions, .hero .stats');
robotHeroItems.forEach((element, index) => { element.classList.add('hero-stagger'); element.style.setProperty('--stagger', `${index * 60}ms`); });

const glassHeader = document.querySelector('.site-header, .bar');
if (glassHeader) { let glassQueued = false; const updateGlass = () => { glassHeader.classList.toggle('is-scrolled', window.scrollY > 8); glassQueued = false; }; window.addEventListener('scroll', () => { if (!glassQueued) { glassQueued = true; requestAnimationFrame(updateGlass); } }, { passive: true }); updateGlass(); }
