import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger/+esm';

gsap.registerPlugin(ScrollTrigger);

const navPrev = document.getElementById('navPrev');
const navNext = document.getElementById('navNext');
const navLabel = document.getElementById('navLabel');

const TOTAL_PAGES = 10;
const CURRENT_PAGE = 6;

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

window.addEventListener('keydown', (event) => {
  const target = event.target;
  const isTypingTarget =
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT');

  if (isTypingTarget || event.metaKey || event.ctrlKey || event.altKey) {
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

window.addEventListener('load', () => {
  gsap
    .timeline({
      scrollTrigger: {
        trigger: '.wrapper',
        start: 'top top',
        end: '+=150%',
        pin: true,
        scrub: true,
        markers: false,
      },
    })
    .to('.image-container img', {
      scale: 2,
      z: 350,
      transformOrigin: 'center center',
      ease: 'power1.inOut',
    })
    .to(
      '.section.hero',
      {
        scale: 1.1,
        transformOrigin: 'center center',
        ease: 'power1.inOut',
      },
      '<',
    );
});
