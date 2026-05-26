import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';

const slides = [
  {
    id: '1',
    title: 'Back to nature.',
    slideNumber: '01',
    text: 'Discover nature',
    image: 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/590856/1.jpg',
    category: 'Nature.',
  },
  {
    id: '2',
    title: 'Chill in the office.',
    slideNumber: '02',
    text: 'Step into your office',
    image: 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/590856/2.jpg',
    category: 'Office.',
  },
  {
    id: '3',
    title: 'From dreams to reality.',
    slideNumber: '03',
    text: 'Go big or go home',
    image: 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/590856/3.jpg',
    category: 'Extension.',
  },
  {
    id: '4',
    title: 'Make a wish.',
    slideNumber: '04',
    text: 'Push it to the limit',
    image: 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/590856/4.jpg',
    category: 'Custom.',
  },
];

const app = document.getElementById('app');
const TOTAL_PAGES = 13;
const CURRENT_PAGE = 10;

app.innerHTML = `
  <div class="preloader" id="preloader">
    <div class="box">
      <p id="loaderText">Loading...</p>
      <div class="box-clip" id="boxClip"></div>
      <div class="box-clip2" id="boxClip2"></div>
    </div>
  </div>

  <header>
    <nav class="navbar" id="navbar" data-expanded="false">
      <button class="navbar-toggle" type="button" aria-expanded="false" aria-label="Toggle navigation" id="navToggle">
        <span class="toggle-bar"></span><span class="toggle-bar"></span><span class="toggle-bar"></span>
      </button>
      <div class="brand"><a href="#">ARK-SHELTER</a></div>
      <div class="nav-center"><ul>
        <li><a class="nav-item" href="#">Home</a></li>
        <li><a class="nav-item" href="#">Nature</a></li>
        <li><a class="nav-item" href="#">Offices</a></li>
        <li><a class="nav-item" href="#">Extension</a></li>
        <li><a class="nav-item" href="#">Custom</a></li>
        <li><a class="nav-item" href="#">About</a></li>
      </ul></div>
      <div class="nav-right"><a class="nav-item" href="#">Contact</a></div>
    </nav>
  </header>

  ${slides.map((s) => `<img class="img-hidden" src="${s.image}" alt="" />`).join('')}

  <div class="slider-container" id="slider" style="background-image:url('${slides[0].image}')">
    <div class="slider-text-container">
      <div class="slide-number-container"><div class="number-wrap" id="numberWrap"></div><span class="slide-number-small">/ 04</span></div>
      <div class="slide-title-container"><div class="title-wrap" id="titleWrap"></div></div>
      <div class="slider-controls" id="controls">
        <button class="slide-prev-btn" id="prevBtn" aria-label="Previous slide"></button>
        <button class="slide-next-btn" id="nextBtn" aria-label="Next slide"></button>
        <button class="slide-overlay-btn" id="overlayBtn" aria-label="Open overlay"></button>
      </div>
    </div>

    <div class="slide-info-container">
      <div class="slide-info-text">
        <div class="slide-info-wrap"><h3 class="slide-info" id="slideInfoCurrent"></h3></div>
        <h4 class="slide-info-hint">Scroll for more</h4>
      </div>
    </div>

    <div class="slide-info-box" id="infoBox">
      <a href="#">Need more info &amp; prices?</a>
      <h4>Download our brochure now</h4>
    </div>
  </div>

  <div class="overlay" id="overlay">
    <div class="overlay-bg"></div>
    <div class="overlay-navigation">
      <div class="overlay-nav-heading">
        <h3 class="overlay-title">Select your purpose</h3>
        <h4 class="overlay-sub">You can click to select</h4>
      </div>
      <nav class="overlay-nav-buttons">
        <button role="switch" aria-checked="true" class="theme-toggle" id="themeToggle"><span></span></button>
        <button class="overlay-close" id="overlayClose">Close</button>
      </nav>
    </div>
    <div class="overlay-slide-container">
      <div class="overlay-preview-wrap" id="previewWrap">
        ${slides
          .map(
            (s, i) => `<div class="overlay-slide-preview" data-index="${i}" style="background:url('${s.image}') center center / cover">
              <h4 class="overlay-preview-title"><span class="overlay-preview-title-number">0${i + 1}.</span><span class="overlay-preview-title-text">${s.category}</span></h4>
            </div>`,
          )
          .join('')}
      </div>
    </div>
  </div>
`;

const numberWrap = document.getElementById('numberWrap');
const titleWrap = document.getElementById('titleWrap');
const slideInfoCurrent = document.getElementById('slideInfoCurrent');
const slider = document.getElementById('slider');
const overlay = document.getElementById('overlay');
const navbar = document.getElementById('navbar');
const controls = document.getElementById('controls');
const previewWrap = document.getElementById('previewWrap');
const overlaySlideContainer = document.querySelector('.overlay-slide-container');

let slideCount = 1;
let isSliding = false;
let isOverlayOpen = false;
let isDragScrolling = false;
let dragPointerId = null;
let dragStartX = 0;
let dragStartScroll = 0;
let suppressPreviewClick = false;
let wheelLocked = false;
let navColorBeforeOverlay = '255 255 255';

function pageFile(pageNumber) {
  return pageNumber === 1 ? '../index.html' : `page${pageNumber}.html`;
}

function loopPage(step) {
  const next = ((CURRENT_PAGE - 1 + step + TOTAL_PAGES) % TOTAL_PAGES) + 1;
  window.location.href = pageFile(next);
}

const navPrev = document.getElementById('navPrev');
const navNext = document.getElementById('navNext');
const navLabel = document.getElementById('navLabel');
if (navPrev) navPrev.setAttribute('href', pageFile(CURRENT_PAGE - 1));
if (navNext) navNext.setAttribute('href', pageFile(CURRENT_PAGE + 1));
if (navLabel) navLabel.textContent = `Page ${CURRENT_PAGE} / ${TOTAL_PAGES}`;

function renderStacks() {
  numberWrap.innerHTML = slides.map((s) => `<span class="slide-number">${s.slideNumber}</span>`).join('');
  titleWrap.innerHTML = slides.map((s) => `<h1 class="slide-title">${s.title}</h1>`).join('');
  if (slideInfoCurrent) {
    slideInfoCurrent.textContent = slides[slideCount - 1]?.text || '';
  }
}

function setWrapPositions() {
  const y = `${-(slideCount - 1) * 100}%`;
  gsap.set(numberWrap, { y });
  gsap.set(titleWrap, { y });
  if (slideInfoCurrent) {
    slideInfoCurrent.textContent = slides[slideCount - 1]?.text || '';
  }
}

function updateSlideBg() {
  slider.style.backgroundImage = `url('${slides[slideCount - 1].image}')`;
}

function animateSlide(direction) {
  if (isSliding) return;
  isSliding = true;
  const y = direction > 0 ? '-=100%' : '+=100%';
  const infoOutY = direction > 0 ? -18 : 18;
  const infoInY = direction > 0 ? 18 : -18;
  const tl = gsap.timeline({ onComplete: () => { isSliding = false; } });
  tl.to(
    ['.slide-title'],
    { 'clip-path': 'polygon(0% 0%, 0% 100%, 0% 100%, 0% 0%)', duration: 0.24 },
    0,
  )
    .to(
      '.slide-info',
      {
        y: infoOutY,
        opacity: 0,
        duration: 0.34,
        ease: 'power2.inOut',
      },
      0.02,
    )
    .to([titleWrap, numberWrap], { y, duration: 0.44, ease: 'power2.inOut' }, 0.2)
    .call(() => {
      if (slideInfoCurrent) {
        slideInfoCurrent.textContent = slides[slideCount - 1]?.text || '';
      }
    }, [], 0.22)
    .set(
      '.slide-info',
      {
        y: infoInY,
        opacity: 0,
      },
      0.22,
    )
    .to(
      '.slide-info',
      {
        y: 0,
        opacity: 1,
        duration: 0.58,
        ease: 'power3.out',
      },
      0.24,
    )
    .to(
      ['.slide-title'],
      { 'clip-path': 'polygon(0% 0%, 0% 100%, 100% 100%, 100% 0%)', duration: 0.44 },
      0.52,
    );
}

function gotoSlide(n, direction) {
  if (isSliding || n < 1 || n > slides.length || n === slideCount) return;
  slideCount = n;
  updateSlideBg();
  animateSlide(direction);
}

document.getElementById('prevBtn').addEventListener('click', () => {
  if (slideCount > 1) gotoSlide(slideCount - 1, -1);
});

document.getElementById('nextBtn').addEventListener('click', () => {
  if (slideCount < slides.length) gotoSlide(slideCount + 1, 1);
});

function openOverlay() {
  if (isOverlayOpen) return;
  isOverlayOpen = true;
  const rootStyles = window.getComputedStyle(document.documentElement);
  navColorBeforeOverlay = rootStyles.getPropertyValue('--nav-rgb').trim() || '255 255 255';
  gsap.to(':root', { '--nav-rgb': '0 0 0', duration: 0.2 });
  const previewCards = '.overlay-slide-preview';
  const previewNumbers = '.overlay-preview-title-number';
  const previewText = '.overlay-preview-title-text';
  gsap.set(previewCards, {
    y: -62,
    'clip-path': 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
  });
  gsap.set(previewNumbers, { y: 34, opacity: 0 });
  gsap.set(previewText, {
    y: 42,
    'clip-path': 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)',
  });
  const tl = gsap.timeline();
  tl.to(navbar, { y: '-100%', duration: 0.35 }, 0)
    .to(overlay, { autoAlpha: 1, duration: 0.35 }, 0.08)
    .to(
      previewCards,
      {
        y: 0,
        'clip-path': 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        stagger: 0.16,
        duration: 1.1,
        ease: 'power3.inOut',
      },
      0.18,
    )
    .to(
      previewNumbers,
      {
        y: 0,
        opacity: 1,
        stagger: 0.16,
        duration: 0.86,
        ease: 'power3.out',
      },
      0.32,
    )
    .to(
      previewText,
      {
        y: 0,
        'clip-path': 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        stagger: 0.16,
        duration: 0.92,
        ease: 'power3.out',
      },
      0.32,
    );
}

function closeOverlay() {
  if (!isOverlayOpen) return;
  isOverlayOpen = false;
  const tl = gsap.timeline();
  tl.to(overlay, { autoAlpha: 0, duration: 0.32 }, 0)
    .to(navbar, { y: 0, duration: 0.4 }, 0.1);
  gsap.to(':root', { '--nav-rgb': navColorBeforeOverlay, duration: 0.2 });
}

document.getElementById('overlayBtn').addEventListener('click', openOverlay);
document.getElementById('overlayClose').addEventListener('click', closeOverlay);

document.querySelectorAll('.overlay-slide-preview').forEach((el) => {
  el.addEventListener('click', () => {
    if (suppressPreviewClick) return;
    const idx = Number(el.dataset.index) + 1;
    const direction = idx > slideCount ? 1 : -1;
    slideCount = idx;
    updateSlideBg();
    setWrapPositions();
    closeOverlay();
  });
});

const themeToggle = document.getElementById('themeToggle');
function applyTheme(theme, syncNavColor = false) {
  if (theme === 'dark') {
    gsap.to(':root', { '--bg-color': '#211f1f', '--text-color-alt': '#fff', duration: 0.25 });
    if (syncNavColor) {
      gsap.to(':root', { '--nav-rgb': '255 255 255', duration: 0.25 });
    }
    gsap.to('.theme-toggle span', { x: 12, duration: 0.2 });
  } else {
    gsap.to(':root', { '--bg-color': '#fff', '--text-color-alt': '#000', '--grey': '#808080', duration: 0.25 });
    if (syncNavColor) {
      gsap.to(':root', { '--nav-rgb': '0 0 0', duration: 0.25 });
    }
    gsap.to('.theme-toggle span', { x: 0, duration: 0.2 });
  }
  window.localStorage.setItem('theme', theme);
}

const startTheme = window.localStorage.getItem('theme') || 'dark';
gsap.set(':root', { '--nav-rgb': '255 255 255' });
applyTheme(startTheme, false);

themeToggle.addEventListener('click', () => {
  const cur = window.localStorage.getItem('theme') || 'light';
  applyTheme(cur === 'dark' ? 'light' : 'dark', true);
});

const navToggle = document.getElementById('navToggle');
navToggle.addEventListener('click', () => {
  const expanded = navbar.dataset.expanded === 'true';
  navbar.dataset.expanded = expanded ? 'false' : 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
});

function setupOverlayDragScroll() {
  if (!overlaySlideContainer || !previewWrap) return;

  const finishDrag = () => {
    if (dragPointerId === null) return;
    overlaySlideContainer.classList.remove('is-dragging');
    dragPointerId = null;
    if (isDragScrolling) {
      suppressPreviewClick = true;
      window.setTimeout(() => {
        suppressPreviewClick = false;
      }, 140);
    }
    isDragScrolling = false;
  };

  overlaySlideContainer.addEventListener('pointerdown', (event) => {
    if (!isOverlayOpen) return;
    dragPointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartScroll = overlaySlideContainer.scrollLeft;
    isDragScrolling = false;
    overlaySlideContainer.setPointerCapture?.(event.pointerId);
  });

  overlaySlideContainer.addEventListener('pointermove', (event) => {
    if (dragPointerId !== event.pointerId) return;
    const deltaX = event.clientX - dragStartX;
    if (!isDragScrolling && Math.abs(deltaX) > 5) {
      isDragScrolling = true;
      overlaySlideContainer.classList.add('is-dragging');
    }
    if (!isDragScrolling) return;
    overlaySlideContainer.scrollLeft = dragStartScroll - deltaX;
    event.preventDefault();
  });

  overlaySlideContainer.addEventListener('pointerup', finishDrag);
  overlaySlideContainer.addEventListener('pointercancel', finishDrag);
  overlaySlideContainer.addEventListener('pointerleave', finishDrag);
}

window.addEventListener('keydown', (event) => {
  const target = event.target;
  const isTypingTarget = target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
  if (isTypingTarget || event.metaKey || event.ctrlKey || event.altKey) return;

  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    loopPage(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    loopPage(1);
  } else if (event.key === 'ArrowUp' && slideCount > 1 && !isOverlayOpen) {
    gotoSlide(slideCount - 1, -1);
  } else if (event.key === 'ArrowDown' && slideCount < slides.length && !isOverlayOpen) {
    gotoSlide(slideCount + 1, 1);
  } else if (event.key === 'Escape' && isOverlayOpen) {
    closeOverlay();
  }
});

window.addEventListener(
  'wheel',
  (event) => {
    if (isOverlayOpen || isSliding || wheelLocked) return;
    if (Math.abs(event.deltaY) < 14) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault();
    wheelLocked = true;

    if (event.deltaY > 0) {
      if (slideCount < slides.length) gotoSlide(slideCount + 1, 1);
    } else if (slideCount > 1) {
      gotoSlide(slideCount - 1, -1);
    }

    window.setTimeout(() => {
      wheelLocked = false;
    }, 360);
  },
  { passive: false },
);

function runPreloader() {
  const preloader = document.getElementById('preloader');
  const boxClip = document.getElementById('boxClip');
  const boxClip2 = document.getElementById('boxClip2');
  const loaderText = document.getElementById('loaderText');

  const loop = gsap.timeline({ repeat: -1, repeatDelay: 0.2 });
  loop
    .to(loaderText, { opacity: 0, duration: 0.4 }, 'o')
    .to(boxClip, { 'clip-path': 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 0.4 }, 'o')
    .to(boxClip, { 'clip-path': 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)', duration: 0.4 })
    .to(loaderText, { opacity: 1, duration: 0.4 }, 'n')
    .to(boxClip2, { 'clip-path': 'polygon(100% 0%, 0% 0%, 0% 100%, 100% 100%)', duration: 0.4 }, 'n')
    .to(boxClip2, { 'clip-path': 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)', duration: 0.4 });

  const images = [...document.querySelectorAll('.img-hidden')];
  Promise.all(images.map((img) => img.decode().catch(() => undefined))).then(() => {
    loop.kill();
    gsap.to(preloader, {
      y: '-100%',
      duration: 0.8,
      onStart: () => {
        const tl = gsap.timeline();
        tl.fromTo('.slide-number-container', { x: '3%' }, { opacity: 1, x: 0, duration: 0.58, ease: 'power3.out' }, 'in+=0.34')
          .fromTo('.slide-title', { y: '200%' }, { y: 0, duration: 1.06, ease: 'power3.out' }, 'in')
          .to('.slide-info-container', { opacity: 1 }, 'in+=0.5')
          .to('.slide-info-box', { 'clip-path': 'polygon(0% 100%, 100% 100%, 100% 0%, 0% 0%)' }, 'in+=0.5')
          .to('.slide-info-box a, .slide-info-box h4', { opacity: 1, stagger: 0.11, duration: 0.68, ease: 'power2.out' }, 'in+=0.98')
          .to(controls, { opacity: 1, duration: 0.52 }, 'in+=0.78');
      },
      onComplete: () => {
        preloader.style.display = 'none';
      },
    });
  });
}

renderStacks();
setWrapPositions();
setupOverlayDragScroll();
runPreloader();
