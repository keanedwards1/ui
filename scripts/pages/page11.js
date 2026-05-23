import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';

const TOTAL_PAGES = 13;
const CURRENT_PAGE = 11;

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

window.addEventListener('keydown', (event) => {
  const target = event.target;
  const isTypingTarget =
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
  if (isTypingTarget || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    loopPage(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    loopPage(1);
  }
});

const hexGroup = document.getElementById('hexs');
const startText = document.getElementById('startText');
const restartPolygon = document.getElementById('restartPolygon');
const restartText = document.getElementById('restartText');
const redDot = document.getElementById('redDot');
const wrapper = document.getElementById('wrapper');

function hexPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const cols = 19;
const rows = 9;
const hexR = 38;
const hStep = Math.sqrt(3) * hexR;
const vStep = 1.5 * hexR;
const xOffset = 34;
const yOffset = 38;

const polygons = [];
const polygonRows = Array.from({ length: rows }, () => []);

for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const cx = xOffset + c * hStep + (r % 2 ? hStep / 2 : 0);
    const cy = yOffset + r * vStep;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    p.setAttribute('points', hexPoints(cx, cy, hexR));
    hexGroup.appendChild(p);
    polygons.push(p);
    polygonRows[r].push(p);
  }
}

function translatePolygonPoints(poly, dx, dy) {
  const raw = poly.getAttribute('points');
  if (!raw) return;
  const nums = raw.trim().split(/[\s,]+/).map(Number);
  for (let i = 0; i < nums.length; i += 2) {
    nums[i] += dx;
    nums[i + 1] += dy;
  }
  const out = [];
  for (let i = 0; i < nums.length; i += 2) {
    out.push(`${nums[i].toFixed(1)} ${nums[i + 1].toFixed(1)}`);
  }
  poly.setAttribute('points', out.join(' '));
}

function centerHexGrid() {
  const box = hexGroup.getBBox();
  const targetCx = 1280 * 0.5;
  const targetCy = 500 * 0.5;
  const currentCx = box.x + box.width * 0.5;
  const currentCy = box.y + box.height * 0.5;
  const dx = targetCx - currentCx;
  const dy = targetCy - currentCy;
  polygons.forEach((poly) => translatePolygonPoints(poly, dx, dy));
}

centerHexGrid();

const centerRow = Math.floor(rows / 2);
const centerCol = Math.floor(cols / 2);
const centerIndex = centerRow * cols + centerCol;
const polygonCenter = polygons[centerIndex];
polygonCenter.classList.add('center');

function placeStartText() {
  const box = polygonCenter.getBBox();
  startText.setAttribute('x', String(box.x + 5));
  startText.setAttribute('y', String(box.y + box.height * 0.72));
  startText.setAttribute('textLength', String(box.width - 10));
}

function placeRestart() {
  const rp = polygons[Math.min(polygons.length - 1, centerIndex + cols * 2 + 2)];
  const box = rp.getBBox();
  restartPolygon.setAttribute('points', rp.getAttribute('points'));
  restartText.setAttribute('x', String(box.x + box.width * 0.13));
  restartText.setAttribute('y', String(box.y + box.height * 0.62));
  redDot.setAttribute('cx', String(box.x + box.width * 0.5));
  redDot.setAttribute('cy', String(box.y + box.height * 1.15));
}

placeStartText();
placeRestart();
window.addEventListener('resize', () => {
  placeStartText();
  placeRestart();
});

const centerNeighbors = [
  centerIndex - cols,
  centerIndex - cols - 1,
  centerIndex - 1,
  centerIndex + cols,
  centerIndex + cols + 1,
  centerIndex + 1,
].filter((idx) => idx >= 0 && idx < polygons.length);

const tl = gsap.timeline({ paused: true });

tl.set(redDot, { autoAlpha: 0 });
tl.to(centerNeighbors.map((i) => polygons[i]), { opacity: 0.2, duration: 0.08, stagger: 0.03 }, 0);
tl.to(polygonCenter, { opacity: 0, duration: 0.12 }, 0.22);
tl.to(startText, { scale: 2.2, transformOrigin: '50% 50%', ease: 'elastic.out(1,0.3)', duration: 0.55 }, 0.05);
tl.to(polygons, { rotation: 30, x: 20, y: -10, duration: 0.8 }, 0.35);

tl.call(() => {
  startText.textContent = 'Hey YOU!';
  startText.setAttribute('textLength', '160');
});
tl.set(startText, { opacity: 0, scale: 1, x: -50, fontSize: '2.5rem' });
tl.to(startText, { opacity: 1, duration: 0.5 });
tl.to(polygons, { scaleX: 1.2, scaleY: 0.8, duration: 0.7, ease: 'power1.out', stagger: { amount: 0.5, from: 'center' } }, '<');

tl.call(() => {
  startText.textContent = 'you';
});
tl.to(startText, { x: '+=47', scale: 1.3, duration: 0.25 });
tl.to(startText, { attr: { textLength: 60 }, ease: 'elastic.out(1,0.3)', duration: 0.8 });

tl.call(() => {
  startText.textContent = 'are';
});
tl.to(startText, { scale: 1.8, transformOrigin: '50% 50%', duration: 0.45, ease: 'elastic.out(1,0.3)' });
tl.to(polygons, { scaleX: 0.1, scaleY: 2, duration: 0.7, ease: 'power1.out', stagger: { amount: 0.5, from: 'center' } }, '<');

tl.call(() => {
  startText.textContent = 'awesome';
});
tl.to(startText, { attr: { textLength: 160 }, scale: 1, x: -60, duration: 0.5, ease: 'elastic.out(1,0.3)' });
tl.to(polygons, { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'power1.out', stagger: { amount: 0.5, from: 'center' } });

tl.to(polygons, { opacity: 0, duration: 1.1, ease: 'elastic.inOut(1,0.3)', stagger: { amount: 0.5, from: 'center' } });
tl.to(startText, { opacity: 0, duration: 0.2 }, '-=1');
tl.set(polygons, { y: 500, opacity: 1 });
tl.to(polygonRows, { y: 0, duration: 1, ease: 'power3.out', stagger: { amount: 1 } });
tl.to(polygons, { rotation: 0, x: 0, y: 0, duration: 1, ease: 'back.out(1.7)', stagger: { amount: 1 } }, '<');

tl.to(polygons, { scale: 0.5, rotation: 90, y: '+=14', duration: 1.5, ease: 'elastic.inOut(1,0.3)', stagger: { amount: 0.5 } });
tl.to(polygons, { scale: 1, x: 0, y: 0, rotation: 0, duration: 1.2, ease: 'elastic.inOut(1,0.3)', stagger: { amount: 0.5 } });

tl.to(polygons, { fill: 'url(#transparentGradient)', duration: 0.35, stagger: { amount: 0.2, from: centerIndex } });
tl.to(polygons, { rotation: -60, yoyo: true, repeat: 1, duration: 1.2, ease: 'sine.inOut', stagger: { amount: 0.5 } });
tl.to(polygonCenter, { scale: 0, rotation: 360, transformOrigin: '50% 50%', duration: 0.8 });
tl.to('#wrapper .bg', { opacity: 0, duration: 1 }, '>-0.3');
tl.call(() => {
  wrapper.style.animationPlayState = 'running';
});
tl.to(restartPolygon, { opacity: 0.5, duration: 1.2 });
tl.to(restartText, { opacity: 1, duration: 1.2 }, '<');
tl.set(redDot, { autoAlpha: 1 });
tl.to(redDot, { opacity: 0, yoyo: true, repeat: -1, duration: 0.4 });

function startOnce() {
  tl.play(0);
  polygonCenter.removeEventListener('click', startOnce);
}

polygonCenter.addEventListener('click', startOnce);
restartPolygon.addEventListener('click', () => {
  startText.textContent = 'Start';
  startText.setAttribute('opacity', '1');
  wrapper.style.animationPlayState = 'paused';
  gsap.set('.bg', { opacity: 1 });
  gsap.set(restartText, { opacity: 0 });
  gsap.set(restartPolygon, { opacity: 0 });
  gsap.set(redDot, { autoAlpha: 0, opacity: 1, y: 0 });
  gsap.set(polygons, { clearProps: 'all', attr: { fill: null } });
  polygons.forEach((p) => p.setAttribute('fill', 'url(#polygonGradient)'));
  polygonCenter.classList.add('center');
  placeStartText();
  tl.restart();
});
