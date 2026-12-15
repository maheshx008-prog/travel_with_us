const navToggle = document.getElementById('navToggle');
const siteNav = document.getElementById('siteNav');
// 1. Hamburger opens/closes the menu
navToggle.addEventListener('click', () => {
  const isOpen = siteNav.classList.toggle('open'); // toggle returns true if the class is now ON
  navToggle.setAttribute('aria-expanded', isOpen);
  navToggle.innerHTML = isOpen ? '&times;' : '&#9776;'; // X when open, hamburger when closed
});
// 2. Close the menu after tapping a link
siteNav.addEventListener('click', (event) => {
  if (event.target.tagName === 'A') {
    siteNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.innerHTML = '&#9776;';
  }
});
// 3. Highlight the link of the page you are on (no need to edit every HTML file)
const currentPage = location.pathname.split('/').pop() || 'index.html';
siteNav.querySelectorAll('a').forEach((link) => {
  if (link.getAttribute('href') === currentPage) link.classList.add('active');
});

const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement; // the <html> element
function updateIcon() {
  themeToggle.innerHTML = root.dataset.theme === 'dark' ? '&#127774;' : '&#127769;'; // sun / moon
}
updateIcon();
themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next; // CSS [data-theme='dark'] takes over
  try { localStorage.setItem('theme', next); } catch (e) {} // remember for next visit and other pages
  updateIcon();
});

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.hero-full video').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
}

const soundBtn = document.getElementById('soundBtn');
const ambient = document.getElementById('ambient');
if (soundBtn && ambient) { // this file is shared by every page, so only run where the button exists
  soundBtn.addEventListener('click', () => {
    if (ambient.paused) {
      ambient.play().then(() => { soundBtn.innerHTML = '&#10074;&#10074; Pause the sound'; }).catch(() => {});
    } else {
      ambient.pause();
      soundBtn.innerHTML = '&#9654; Listen to the sound of this place';
    }
  });
}

document.documentElement.classList.add('js-ready');   // tells CSS that JavaScript is working

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {              // the element has entered the screen
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);      // animate only once
    }
  });
}, { threshold: 0.15 });                     // trigger when 15% is visible

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

const galleryDialog = document.getElementById('galleryDialog');
const galleryDialogImage = document.getElementById('galleryDialogImage');
const galleryDialogClose = document.getElementById('galleryDialogClose');

if (galleryDialog && galleryDialogImage && galleryDialogClose) {
  const galleryImages = document.querySelectorAll('.gallery img');

  function openGalleryImage(image) {
    galleryDialogImage.src = image.currentSrc || image.src;
    galleryDialogImage.alt = image.alt;
    galleryDialog.showModal();
  }

  galleryImages.forEach((image) => {
    image.setAttribute('role', 'button');
    image.setAttribute('tabindex', '0');
    image.setAttribute('aria-haspopup', 'dialog');
    image.setAttribute('aria-label', `Zoom ${image.alt}`);

    image.addEventListener('click', () => openGalleryImage(image));
    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openGalleryImage(image);
      }
    });
  });

  galleryDialogClose.addEventListener('click', () => galleryDialog.close());
  galleryDialog.addEventListener('click', (event) => {
    if (event.target === galleryDialog) galleryDialog.close();
  });
}

function animateCount(el) {
  const target = Number(el.dataset.target);        // the number written in data-target
  const duration = 1500;                           // milliseconds
  const startTime = performance.now();

  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);   // 0 -> 1
    el.textContent = Math.round(progress * target);
    if (progress < 1) requestAnimationFrame(frame);               // draw the next frame
  }
  requestAnimationFrame(frame);
}

const countObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) { animateCount(entry.target); observer.unobserve(entry.target); }
  });
}, { threshold: 0.6 });

document.querySelectorAll('.count').forEach((el) => countObserver.observe(el));

const progressBar = document.getElementById('progressBar');
const toTop = document.getElementById('toTop');

window.addEventListener('scroll', () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = percent + '%';
  toTop.classList.toggle('show', window.scrollY > 400);   // toggle(name, condition)
});

toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
