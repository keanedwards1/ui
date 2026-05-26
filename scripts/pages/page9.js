const navPrev = document.getElementById('navPrev');
const navNext = document.getElementById('navNext');
const navLabel = document.getElementById('navLabel');
const clockEl = document.querySelector('.clock');
const powerBtn = document.getElementById('powerBtn');
const tubeBaseEl = document.querySelector('.tube-base');

const TOTAL_PAGES = 13;
const CURRENT_PAGE = 9;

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

function positionPowerButton() {
  if (!powerBtn || !tubeBaseEl || !clockEl) return;

  const baseRect = tubeBaseEl.getBoundingClientRect();
  const clockRect = clockEl.getBoundingClientRect();

  const x = baseRect.left - clockRect.left + baseRect.width * 0.5;
  const y = baseRect.top - clockRect.top + baseRect.height * 0.33 + 56;

  powerBtn.style.left = `${x}px`;
  powerBtn.style.top = `${y}px`;
}

function updateTimeAndDate() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const amPm = hours >= 12 ? 'PM' : 'AM';

  if (hours > 12) {
    hours -= 12;
  } else if (hours === 0) {
    hours = 12;
  }

  let timeStr = hours.toString().padStart(2, '0') + minutes;
  if (timeStr.startsWith('0')) {
    timeStr = ' ' + timeStr.slice(1);
  }

  let month = (now.getMonth() + 1).toString().padStart(2, '0');
  let day = now.getDate().toString().padStart(2, '0');
  const year = now.getFullYear().toString().slice(-2);

  if (month.startsWith('0')) {
    month = ' ' + month.slice(1);
  }
  if (day.startsWith('0')) {
    day = ' ' + day.slice(1);
  }

  const displayStr = timeStr + amPm + month + day + year;

  for (let i = 0; i < 12; i++) {
    const c1 = document.getElementById(`char${i}1`);
    const c2 = document.getElementById(`char${i}2`);
    if (c1) c1.textContent = displayStr[i] ?? ' ';
    if (c2) c2.textContent = displayStr[i] ?? ' ';
  }
}

if (powerBtn && clockEl) {
  powerBtn.addEventListener('click', () => {
    clockEl.classList.toggle('off');
  });
}

window.addEventListener('resize', () => {
  requestAnimationFrame(positionPowerButton);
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

  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    loopPage(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    loopPage(1);
  } else if (event.key.toLowerCase() === 'p') {
    event.preventDefault();
    if (clockEl) clockEl.classList.toggle('off');
  }
});

updateTimeAndDate();
setInterval(updateTimeAndDate, 60000);
requestAnimationFrame(positionPowerButton);
