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

// Preserve original text for assistive technology while animating visual word spans.
function addWordReveal(heading) {
  const accessibleText = heading.innerText.replace(/\s+/g, ' ').trim();
  heading.setAttribute('aria-label', accessibleText);
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let wordIndex = 0;
  nodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    node.nodeValue.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) fragment.append(document.createTextNode(part));
      else {
        const word = document.createElement('span');
        word.className = 'word-reveal';
        word.setAttribute('aria-hidden', 'true');
        word.style.setProperty('--word-delay', `${Math.min(wordIndex++, 8) * 55}ms`);
        word.textContent = part;
        fragment.append(word);
      }
    });
    node.replaceWith(fragment);
  });
  heading.classList.add('words-prepared');
}
document.querySelectorAll('.hero h1, .report > h1').forEach(addWordReveal);

// Observe each step card independently. A viewport check covers deep links and fast scrolls.
const revealTargets = document.querySelectorAll('.hero, .section-head, .model-info, .card, .photo, .story-card, .result, .report-photos, .pager, .step-card, .words-prepared');
const revealList = [...revealTargets];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen = window.matchMedia('(max-width: 767px)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  revealList.forEach((element, index) => {
    element.classList.add('reveal-on-scroll');
    element.style.setProperty('--reveal-delay', `${smallScreen ? (index % 2) * 40 : (index % 4) * 80}ms`);
  });
  document.querySelectorAll('.words-prepared').forEach(heading => heading.classList.add('words-ready'));
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -12px 0px' });
  revealList.forEach(element => revealObserver.observe(element));
  const revealVisibleNow = () => revealList.forEach(element => {
    if (element.classList.contains('is-visible')) return;
    const rect = element.getBoundingClientRect();
    const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
    if (visible > 0 && visible / Math.max(rect.height, 1) >= 0.12) element.classList.add('is-visible');
  });
  revealVisibleNow();
  let revealFrame = false;
  window.addEventListener('scroll', () => { if (!revealFrame) { revealFrame = true; requestAnimationFrame(() => { revealVisibleNow(); revealFrame = false; }); } }, { passive: true });
  window.addEventListener('hashchange', revealVisibleNow);
} else {
  revealList.forEach(element => element.classList.add('is-visible'));
  document.querySelectorAll('.words-prepared').forEach(heading => heading.classList.add('words-ready', 'is-visible'));
}

const robotHeroItems = document.querySelectorAll('.hero .eyebrow, .hero h1, .hero .lede, .hero .actions, .hero .stats');
robotHeroItems.forEach((element, index) => { element.classList.add('hero-stagger'); element.style.setProperty('--stagger', `${index * 60}ms`); });

const glassHeader = document.querySelector('.site-header, .bar');
if (glassHeader) { let glassQueued = false; const updateGlass = () => { glassHeader.classList.toggle('is-scrolled', window.scrollY > 8); glassQueued = false; }; window.addEventListener('scroll', () => { if (!glassQueued) { glassQueued = true; requestAnimationFrame(updateGlass); } }, { passive: true }); updateGlass(); }
