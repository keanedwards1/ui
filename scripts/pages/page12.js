const canvas = document.getElementById('gl-canvas');
const gl = canvas.getContext('webgl2');

const TOTAL_PAGES = 13;
const CURRENT_PAGE = 12;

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
  }
});

if (!gl) {
  throw new Error('WebGL2 is not supported in this browser.');
}

const vertexSource = `#version 300 es
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

in vec4 position;

void main(void) {
  gl_Position = position;
}`;

const fragmentSource = `#version 300 es
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

out vec4 fragColor;

uniform vec2 resolution;
uniform float time;
uniform vec2 touch;
uniform int pointerCount;

#define mouse (touch/resolution)
#define P pointerCount
#define T time
#define S smoothstep

#define hue(a) (.6+.6*cos(10.3*(a)+vec3(0,23,21)))

mat2 rot(float a) {
  float c = cos(a),
  s = sin(a);

  return mat2(c, -s, s, c);
}

float rnd(vec2 p) {
  return fract(sin(dot(p, p.yx + vec2(234, 654))) * 345678.);
}

float orbit(vec2 p, float s) {
  return floor(atan(p.x, p.y) * s + .5) / s;
}

vec3 sky(vec2 uv) {
  vec3 col = vec3(0),
  p = vec3(0),
  rd = normalize(vec3(uv, 1));

  const float steps = 30.;
  float dd = .0;

  for (float i = .0; i < steps; i++) {
    p.z -= 4.;
    p.xz *= rot(T * .2);
    p.yz *= rot(sin(T * .2) * .5);
    p.zx *= rot(orbit(p.zx, 12.));

    float a = p.x;

    p.yx *= rot(orbit(p.yx, 2.));

    float b = p.x - T;

    p.x = fract(b - .5) - .5;

    float d = length(p) - (a - S(b + .05, b, T) * 30.) * (cos(T) * 5e-2 + 1e-1) * 1e-1;
    dd += d;

    col += (hue(dd) * .04) / (1.+abs(d) * 40.);

    p = rd * dd;
  }

  return col;
}

vec3 shade(float a) {
  float t = sin(T * 4.) * .5 + .5,
  tt = sin(T * .2) * .5 + .5;
  return hue(S(t, .5, vec3(a * tt)));
}

vec3 pattern(vec2 uv) {
  const float z = 6.,
  n = 4.;
  uv *= z;

  vec2 g = abs((fract(uv / n - .5) - .5) * n),
  id = floor(uv / n + .5);
  id = mix(id, abs(id), step(sin(T * .33333), .0));

  return mix(
    vec3(0),
    shade(
      rnd(
        vec2(log(length(vec2(234, 654) + id * 100.)), atan(id.y, id.x))
        +floor(10. * fract(-T * (floor(mod(T * 4., 24.)) == .0 ? 4.: .4))))),
    S(1.9, 1.85, max(g.x, g.y)));
}

float disc(vec3 p, vec2 s, float r) {
  vec2 e = vec2(
    length(abs(p.xz)),
    abs(p.y)) - s;

  return length(max(e, .0)) +
  min(.0, max(e.x, e.y)) - r;
}

vec2 map(vec3 p) {
  vec3 q = p;
  q.y += .2;
  q.x *= .5;
  q = vec3(rot(1.2 * q.x) * q.xy, q.z);
  q = vec3(q.x, rot(q.z) * q.yz);
  q.yz *= rot(-3.14159265);

  vec2
  sph = vec2(.5 * disc(2. * q, 2. * vec2(1, .1) - .05, .05), 1),
  flr = vec2(p.y + 1., 0),
  cln = vec2(-(p.y - 1.), 2),
  d = flr.x < sph.x ? flr: sph;
  d = cln.x < d.x ? cln: d;

  d.x *= .5;

  return d;
}

vec3 norm(vec3 p) {
  const float h = 1e-3;
  const vec2 k = vec2(1, -1);
  return normalize(
    k.xyy * map(p + k.xyy * h).x +
    k.yxy * map(p + k.yxy * h).x +
    k.yyx * map(p + k.yyx * h).x +
    k.xxx * map(p + k.xxx * h).x);
}

void cam(inout vec3 p) {
  if (P>0) {
    p.yz *= rot(-mouse.y*.4+.2);
    p.xz *= rot(3.1415-mouse.x*6.3);
  } else {
    p.yz *= rot((cos(-T * .5) * .5) * .2);
    p.xz *= rot(T * .2);
  }
}

void main(void) {
  vec2 uv = (
    gl_FragCoord.xy - .5 * resolution
  ) / min(resolution.x, resolution.y);

  vec3 col = vec3(0),
  p = vec3(0, 0, -3),
  rd = normalize(vec3(uv, 1));

  cam(p);
  cam(rd);

  const float steps = 400.,
  maxd = 40.;
  float dd = .0,
  bnz = .0;

  for (float i = .0; i < steps; i++) {
    vec2 d = map(p);

    if (d.x < 1e-3) {
      if (bnz++ > 3.)  break;

      if (d.y == 2.) {
        col += sky(p.xz);
        break;
      } else if (d.y == .0) {
        col += max(.1, bnz) * pattern(p.xz * .5);
      }

      vec3 n = norm(p);
      rd = reflect(rd, n);
      d.x = 5e-3;
    }

    if (dd > maxd) {
      dd = maxd;
      break;
    }

    dd += d.x;
    p += rd * d.x;
  }

  col *= exp(-125e-5 * dd * dd * dd);

  fragColor = vec4(col, 1);
}`;

function compile(shader, source) {
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
  }
}

let program;

function setup() {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);

  compile(vs, vertexSource);
  compile(fs, fragmentSource);

  program = gl.createProgram();

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
  }
}

let vertices;
let buffer;

function init() {
  vertices = [
    -1, -1,
    1, -1,
    -1, 1,
    -1, 1,
    1, -1,
    1, 1,
  ];

  buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

  const position = gl.getAttribLocation(program, 'position');

  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  program.resolution = gl.getUniformLocation(program, 'resolution');
  program.time = gl.getUniformLocation(program, 'time');
  program.touch = gl.getUniformLocation(program, 'touch');
  program.pointerCount = gl.getUniformLocation(program, 'pointerCount');
}

const dpr = Math.max(1, 0.5 * window.devicePixelRatio);

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);

  gl.viewport(0, 0, canvas.width, canvas.height);
}

window.addEventListener('resize', resize);

const mouse = {
  x: 0,
  y: 0,
  touches: new Set(),
  update(x, y, pointerId) {
    this.x = x * dpr;
    this.y = (window.innerHeight - y) * dpr;
    this.touches.add(pointerId);
  },
  remove(pointerId) {
    this.touches.delete(pointerId);
  },
};

function loop(now) {
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.uniform2f(program.resolution, canvas.width, canvas.height);
  gl.uniform1f(program.time, now * 1e-3);
  gl.uniform2f(program.touch, mouse.x, mouse.y);
  gl.uniform1i(program.pointerCount, mouse.touches.size);
  gl.drawArrays(gl.TRIANGLES, 0, vertices.length * 0.5);
  requestAnimationFrame(loop);
}

setup();
init();
resize();
loop(0);

window.addEventListener('pointerdown', (e) => {
  mouse.update(e.clientX, e.clientY, e.pointerId);
});

window.addEventListener('pointerup', (e) => {
  mouse.remove(e.pointerId);
});

window.addEventListener('pointercancel', (e) => {
  mouse.remove(e.pointerId);
});

window.addEventListener('pointermove', (e) => {
  if (mouse.touches.has(e.pointerId)) {
    mouse.update(e.clientX, e.clientY, e.pointerId);
  }
});
