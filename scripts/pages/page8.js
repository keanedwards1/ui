import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';

const navPrev = document.getElementById('navPrev');
const navNext = document.getElementById('navNext');
const navLabel = document.getElementById('navLabel');

const TOTAL_PAGES = 13;
const CURRENT_PAGE = 8;

function pageFile(pageNumber) {
  return pageNumber === 1 ? '../index.html' : `page${pageNumber}.html`;
}

function loopPage(step) {
  const next = ((CURRENT_PAGE - 1 + step + TOTAL_PAGES) % TOTAL_PAGES) + 1;
  window.location.href = pageFile(next);
}

if (navPrev) navPrev.setAttribute('href', pageFile(CURRENT_PAGE - 1));
if (navNext) navNext.setAttribute('href', pageFile(CURRENT_PAGE + 1));
if (navLabel) navLabel.textContent = `Page ${CURRENT_PAGE} / ${TOTAL_PAGES}`;

const sections = [...document.querySelectorAll('.section')];
const images = [...document.querySelectorAll('.background')];
const headings = [...document.querySelectorAll('.section-title')];
const outerWrappers = [...document.querySelectorAll('.wrapper-outer')];
const innerWrappers = [...document.querySelectorAll('.wrapper-inner')];

let currentIndex = -1;
let animating = false;

const wrap = (index, max) => (index + max) % max;

gsap.set(outerWrappers, { yPercent: 100 });
gsap.set(innerWrappers, { yPercent: -100 });

function gotoSection(index, direction) {
  index = wrap(index, sections.length);
  animating = true;

  const fromTop = direction === -1;
  const dFactor = fromTop ? -1 : 1;
  const tl = gsap.timeline({
    defaults: { duration: 1.25, ease: 'power1.inOut' },
    onComplete: () => {
      animating = false;
    },
  });

  if (currentIndex >= 0) {
    gsap.set(sections[currentIndex], { zIndex: 0 });
    tl.to(images[currentIndex], { yPercent: -15 * dFactor }).set(sections[currentIndex], { autoAlpha: 0 });
  }

  gsap.set(sections[index], { autoAlpha: 1, zIndex: 1 });
  tl.fromTo(
    [outerWrappers[index], innerWrappers[index]],
    { yPercent: (i) => (i ? -100 * dFactor : 100 * dFactor) },
    { yPercent: 0 },
    0,
  )
    .fromTo(images[index], { yPercent: 15 * dFactor }, { yPercent: 0 }, 0)
    .fromTo(
      headings[index],
      { autoAlpha: 0, yPercent: 150 * dFactor },
      {
        autoAlpha: 1,
        yPercent: 0,
        duration: 1,
        ease: 'power2',
        stagger: { each: 0.02, from: 'random' },
      },
      0.2,
    );

  currentIndex = index;
}

function navigateSectionById(id) {
  const index = sections.findIndex((section) => section.id === id);
  if (index !== -1 && index !== currentIndex && !animating) {
    gotoSection(index, index > currentIndex ? 1 : -1);
  }
}

let lastTap = 0;
document.addEventListener('touchend', (event) => {
  const currentTime = Date.now();
  const tapLength = currentTime - lastTap;
  if (tapLength < 500 && tapLength > 0 && !animating) {
    gotoSection(currentIndex + 1, 1);
    event.preventDefault();
  }
  lastTap = currentTime;
});

window.addEventListener('wheel', (event) => {
  if (animating) return;
  if (event.deltaY < 0) {
    gotoSection(currentIndex - 1, -1);
  } else if (event.deltaY > 0) {
    gotoSection(currentIndex + 1, 1);
  }
}, { passive: true });

document.querySelectorAll('header nav a').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    navigateSectionById(e.currentTarget.getAttribute('href').slice(1));
  });
});

window.addEventListener('keydown', (event) => {
  const target = event.target;
  const isTypingTarget =
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT');

  if (isTypingTarget || event.metaKey || event.ctrlKey || event.altKey) return;

  if (event.key === 'ArrowUp' && !animating) {
    event.preventDefault();
    gotoSection(currentIndex - 1, -1);
    return;
  }

  if (event.key === 'ArrowDown' && !animating) {
    event.preventDefault();
    gotoSection(currentIndex + 1, 1);
    return;
  }

  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    loopPage(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    loopPage(1);
  }
});

gotoSection(0, 1);
