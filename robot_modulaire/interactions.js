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
