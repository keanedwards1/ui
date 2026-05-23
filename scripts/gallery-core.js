function pageFile(pageNumber) {
  return pageNumber === 1 ? "../index.html" : `page${pageNumber}.html`;
}

function getLoopedPage(currentPage, step, totalPages) {
  return ((currentPage - 1 + step + totalPages) % totalPages) + 1;
}

function rand(seed) {
  const value = Math.sin(seed * 128.321) * 43758.5453123;
  return value - Math.floor(value);
}

export function initGalleryPage(config) {
  const {
    currentPage,
    totalPages = 10,
    mode = "orbits",
    hue = 210,
    subtitle = "",
  } = config;

  const visual = document.getElementById("visual");
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const navPrev = document.getElementById("navPrev");
  const navNext = document.getElementById("navNext");
  const navLabel = document.getElementById("navLabel");

  if (!visual || !navPrev || !navNext || !navLabel) {
    throw new Error("Missing required page elements for gallery page.");
  }

  if (pageSubtitle) {
    pageSubtitle.textContent = subtitle;
  }

  if (pageTitle) {
    pageTitle.textContent = `Page ${currentPage}`;
  }

  const prevPage = getLoopedPage(currentPage, -1, totalPages);
  const nextPage = getLoopedPage(currentPage, 1, totalPages);
  navPrev.setAttribute("href", pageFile(prevPage));
  navNext.setAttribute("href", pageFile(nextPage));
  navLabel.textContent = `Page ${currentPage} / ${totalPages}`;

  window.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTypingTarget =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT");

    if (isTypingTarget || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      window.location.href = pageFile(prevPage);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      window.location.href = pageFile(nextPage);
    }
  });

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context not available.");
  }
  visual.appendChild(canvas);

  let width = 0;
  let height = 0;
  let dpr = 1;
  const particleCount = 120;
  const particles = Array.from({ length: particleCount }, (_, index) => ({
    radius: 1 + rand(index + currentPage) * 2.8,
    speed: 0.3 + rand(index * 2.1 + currentPage) * 1.2,
    offset: rand(index * 4.1 + currentPage) * Math.PI * 2,
    orbit: 0.2 + rand(index * 7.7 + currentPage) * 1.1,
  }));

  function resize() {
    const rect = visual.getBoundingClientRect();
    width = Math.max(2, Math.floor(rect.width));
    height = Math.max(2, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawWaves(t) {
    const lines = 26;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < lines; i += 1) {
      const p = i / (lines - 1);
      const yBase = p * height;
      const alpha = 0.08 + p * 0.24;
      ctx.strokeStyle = `hsla(${hue + p * 40}, 90%, 65%, ${alpha})`;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 16) {
        const y =
          yBase +
          Math.sin(x * 0.014 + t * 1.1 + p * 4.2) * (16 + p * 40) +
          Math.cos(x * 0.004 + t * 0.7 + p * 7.2) * 10;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawOrbits(t) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    particles.forEach((p, i) => {
      const angle = t * p.speed + p.offset;
      const rx = (width * 0.12 + i * 1.9) * p.orbit;
      const ry = (height * 0.1 + i * 1.4) * p.orbit;
      const x = cx + Math.cos(angle) * rx;
      const y = cy + Math.sin(angle * 1.2) * ry;
      ctx.fillStyle = `hsla(${hue + i * 0.8}, 92%, 68%, 0.75)`;
      ctx.beginPath();
      ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawGridPulse(t) {
    const step = 36;
    for (let y = 0; y <= height + step; y += step) {
      for (let x = 0; x <= width + step; x += step) {
        const wave = Math.sin(t * 1.8 + x * 0.016 + y * 0.013);
        const scale = 2 + ((wave + 1) * 0.5) * 8;
        ctx.fillStyle = `hsla(${hue + wave * 30}, 85%, 62%, 0.5)`;
        ctx.fillRect(x - scale / 2, y - scale / 2, scale, scale);
      }
    }
  }

  function drawSpiral(t) {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const points = 420;
    for (let i = 0; i < points; i += 1) {
      const p = i / points;
      const angle = p * 28 + t * 1.9;
      const radius = p * Math.min(width, height) * 0.46;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      const r = 1 + p * 2;
      ctx.fillStyle = `hsla(${hue + p * 100}, 100%, ${55 + p * 25}%, 0.45)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRibbons(t) {
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i += 1) {
      const p = i / 11;
      ctx.strokeStyle = `hsla(${hue + p * 80}, 95%, 66%, ${0.18 + p * 0.24})`;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 12) {
        const y =
          height * 0.5 +
          Math.sin(x * 0.01 + t * (0.5 + p) * 1.5 + i) * (45 + i * 7) +
          Math.sin(x * 0.021 + t * 0.7 + i * 0.8) * 20;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawBars(t) {
    const cols = 64;
    const w = width / cols;
    for (let i = 0; i < cols; i += 1) {
      const p = i / cols;
      const bar = (Math.sin(t * 2 + i * 0.32) + Math.cos(t * 1.1 + i * 0.18)) * 0.5;
      const h = (0.1 + (bar + 1) * 0.45) * height;
      ctx.fillStyle = `hsla(${hue + p * 120}, 92%, 62%, 0.7)`;
      ctx.fillRect(i * w, height - h, w - 2, h);
    }
  }

  function drawGlowDots(t) {
    particles.forEach((p, i) => {
      const x = (rand(i + 1.2) * width + t * (16 + i * 0.03) * p.speed) % width;
      const y =
        (rand(i * 2.4 + 4.1) * height +
          Math.sin(t * p.speed + p.offset) * 70 +
          height) %
        height;
      const glow = 8 + Math.sin(t * 2 + i) * 4;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, glow);
      grad.addColorStop(0, `hsla(${hue + i * 0.6}, 100%, 70%, 0.75)`);
      grad.addColorStop(1, "hsla(0, 0%, 100%, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, glow, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawCrosshatch(t) {
    const step = 24;
    ctx.lineWidth = 1;
    for (let i = -height; i < width + height; i += step) {
      const offset = Math.sin(t * 0.8 + i * 0.03) * 8;
      ctx.strokeStyle = `hsla(${hue + i * 0.08}, 85%, 64%, 0.15)`;
      ctx.beginPath();
      ctx.moveTo(i + offset, 0);
      ctx.lineTo(i - height + offset, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i - offset, height);
      ctx.lineTo(i - height - offset, 0);
      ctx.stroke();
    }
  }

  function drawMode(t) {
    if (mode === "waves") drawWaves(t);
    else if (mode === "orbits") drawOrbits(t);
    else if (mode === "grid") drawGridPulse(t);
    else if (mode === "spiral") drawSpiral(t);
    else if (mode === "ribbons") drawRibbons(t);
    else if (mode === "bars") drawBars(t);
    else if (mode === "glow") drawGlowDots(t);
    else if (mode === "crosshatch") drawCrosshatch(t);
    else drawOrbits(t);
  }

  let rafId = null;
  function frame(now) {
    const t = now * 0.001;
    ctx.fillStyle = "rgba(5, 7, 12, 0.16)";
    ctx.fillRect(0, 0, width, height);
    drawMode(t);
    rafId = requestAnimationFrame(frame);
  }

  resize();
  frame(0);
  window.addEventListener("resize", resize);
  window.addEventListener("beforeunload", () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
  });
}
