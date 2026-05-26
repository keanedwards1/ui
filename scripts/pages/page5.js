import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';
import { Pane } from 'https://cdn.jsdelivr.net/npm/tweakpane@4.0.5/+esm';

const navPrev = document.getElementById('navPrev');
const navNext = document.getElementById('navNext');
const navLabel = document.getElementById('navLabel');

const TOTAL_PAGES = 13;
const CURRENT_PAGE = 5;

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

const c = document.querySelector('#c');
if (!c) {
  throw new Error('Missing #c canvas element.');
}

const ctx = c.getContext('2d');
if (!ctx) {
  throw new Error('2D context unavailable.');
}

const cw = 2000;
const ch = cw;
c.width = c.height = cw;

let cRect = c.getBoundingClientRect();
let sx = cw / cRect.width;
let sy = ch / cRect.height;

const T = Math.PI * 2;
const m = { x: cw / 2, y: ch / 2, s: 1.5, x2: cw / 2, y2: ch / 2 };
const xTo = gsap.quickTo(m, 'x', { duration: 1, ease: 'expo' });
const yTo = gsap.quickTo(m, 'y', { duration: 1, ease: 'expo' });
const sTo = gsap.quickTo(m, 's', { duration: 2, ease: 'power2' });
let boxes = [];

const imgs = {
  logo: 'https://assets.codepen.io/721952/logo_2000x2000.png',
  flowers: `https://images.unsplash.com/photo-1777059269563-51fdb397358c?q=80&w=${cw}`,
  'snowy mountain': `https://images.unsplash.com/photo-1648723906701-260f1be9bd68?q=80&w=${cw}`,
  prism: `https://images.unsplash.com/photo-1597589827317-4c6d6e0a90bd?q=80&w=${cw}`,
  'northern lights': `https://images.unsplash.com/photo-1680666032153-46856cdcb21f?q=80&w=${cw}`,
  portrait: `https://images.unsplash.com/photo-1665174286799-5c51dcc9748a?q=80&w=${cw}`,
};

const props = {
  img: imgs.flowers,
  boxSize: 123,
  fade: false,
  dots: true,
  dotColor: '#fff',
};

ctx.fillStyle = props.dotColor;

const img = new Image();
img.crossOrigin = 'anonymous';
img.src = props.img;
img.onload = initImg;

function buildBoxes() {
  boxes = [];
  for (let x = 0; x <= cw; x += props.boxSize) {
    for (let y = 0; y <= ch; y += props.boxSize) {
      boxes.push({ x, y, d: 0, s: 0 });
    }
  }
}

function initImg() {
  buildBoxes();
  gsap.ticker.remove(update);
  gsap.ticker.add(update);
}

function update() {
  const d = Math.hypot(m.x - m.x2, m.y - m.y2);
  sTo((d / cw) * 2);

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, 0, 0, cw, ch, 0, 0, cw, ch);

  boxes.forEach(drawImg);

  if (props.fade) ctx.globalAlpha = 1;
  if (props.dots) boxes.forEach(drawDots);
}

function drawImg(box) {
  box.d = Math.hypot(box.x - m.x, box.y - m.y);
  box.s = 1 - gsap.utils.clamp(0, 1, box.d / cw / m.s);

  if (box.s < 0.001) return;

  const boxScaled = props.boxSize * box.s;
  if (props.fade) ctx.globalAlpha = box.s;

  ctx.drawImage(
    img,
    box.x + boxScaled / 2,
    box.y + boxScaled / 2,
    props.boxSize - boxScaled,
    props.boxSize - boxScaled,
    box.x,
    box.y,
    props.boxSize,
    props.boxSize,
  );
}

function drawDots(box) {
  ctx.beginPath();
  ctx.arc(box.x, box.y, props.boxSize * 0.15 * box.s, 0, T);
  ctx.fill();
}

c.addEventListener('pointermove', (e) => {
  m.x2 = (e.x - cRect.left) * sx;
  m.y2 = (e.y - cRect.top) * sy;
  xTo(m.x2);
  yTo(m.y2);
});

window.addEventListener('resize', () => {
  cRect = c.getBoundingClientRect();
  sx = cw / cRect.width;
  sy = ch / cRect.height;
});

const pane = new Pane({ title: 'Options', expanded: false });

const pImg = pane.addBinding(props, 'img', { options: imgs });
pImg.on('change', (e) => {
  img.src = e.value;
  img.onload = initImg;
});

const pBoxSize = pane.addBinding(props, 'boxSize', { min: 25, max: 250, step: 1 });
pBoxSize.on('change', (e) => {
  props.boxSize = e.value;
  buildBoxes();
});

const pFade = pane.addBinding(props, 'fade');
pFade.on('change', (e) => {
  props.fade = e.value;
});

const pDrawDots = pane.addBinding(props, 'dots');
pDrawDots.on('change', (e) => {
  props.dots = e.value;
});

const pDotColor = pane.addBinding(props, 'dotColor');
pDotColor.on('change', (e) => {
  props.dotColor = e.value;
  ctx.fillStyle = props.dotColor;
});
