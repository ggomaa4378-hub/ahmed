// ══════════════════════════════════════════
//  SETUP
// ══════════════════════════════════════════
const bgCanvas   = document.getElementById('bg');
const bgCtx      = bgCanvas.getContext('2d');
const hCanvas    = document.getElementById('heart');
const hCtx       = hCanvas.getContext('2d');
const heartWrap  = document.getElementById('heartWrap');
const celebBtn   = document.getElementById('celebBtn');

let W, H;
let mouse        = { x: -999, y: -999 };
let onHeart      = false;
let particles    = [];
let words        = [];
let stars        = [];

// ══════════════════════════════════════════
//  RESIZE
// ══════════════════════════════════════════
function resize() {
  W = bgCanvas.width  = window.innerWidth;
  H = bgCanvas.height = window.innerHeight;
  buildStars();
}
window.addEventListener('resize', resize);
resize();

// ══════════════════════════════════════════
//  STARS
// ══════════════════════════════════════════
function buildStars() {
  stars = Array.from({ length: 180 }, () => ({
    x:  Math.random() * W,
    y:  Math.random() * H,
    r:  Math.random() * 1.1 + 0.2,
    ph: Math.random() * Math.PI * 2,
    sp: Math.random() * 0.012 + 0.004,
  }));
}

// ══════════════════════════════════════════
//  DRAW HELPERS
// ══════════════════════════════════════════

// Draw a heart shape centered at (x, y), sized by `s`
function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x,          y - s * 0.1,  x - s,      y - s * 0.1, x - s,      y + s * 0.3);
  ctx.bezierCurveTo(x - s,      y + s * 0.7,  x,          y + s * 1.3, x,          y + s * 1.6);
  ctx.bezierCurveTo(x,          y + s * 1.3,  x + s,      y + s * 0.7, x + s,      y + s * 0.3);
  ctx.bezierCurveTo(x + s,      y - s * 0.1,  x,          y - s * 0.1, x,          y + s * 0.3);
  ctx.closePath();
}

// Draw the animated sticker heart
function drawHeart(t) {
  hCtx.clearRect(0, 0, 260, 260);
  const cx     = 130;
  const cy     = 118;
  const bob    = Math.sin(t * 0.003) * 6;
  const scaleX = 1 + Math.sin(t * 0.0028) * 0.04;
  const scaleY = 1 - Math.sin(t * 0.0028) * 0.04;
  const wobble = Math.sin(t * 0.0018) * 0.035;
  const s      = onHeart ? 1.14 : 1;

  hCtx.save();
  hCtx.translate(cx, cy + bob);
  hCtx.scale(scaleX * s, scaleY * s);
  hCtx.rotate(wobble);

  // Outer glow ring when hovered
  if (onHeart) {
    hCtx.save();
    const r = 82 + Math.sin(t * 0.005) * 4;
    hCtx.strokeStyle = 'rgba(232,84,122,0.2)';
    hCtx.lineWidth   = 14;
    hCtx.beginPath();
    hCtx.arc(0, 0, r, 0, Math.PI * 2);
    hCtx.stroke();
    hCtx.strokeStyle = 'rgba(232,84,122,0.12)';
    hCtx.lineWidth   = 28;
    hCtx.beginPath();
    hCtx.arc(0, 0, r + 16, 0, Math.PI * 2);
    hCtx.stroke();
    hCtx.restore();
  }

  // Heart body
  heartPath(hCtx, 0, -40, 42);
  hCtx.fillStyle   = onHeart ? '#e8315f' : '#e8547a';
  hCtx.fill();
  hCtx.strokeStyle = 'rgba(255,255,255,0.15)';
  hCtx.lineWidth   = 2;
  hCtx.stroke();

  // Inner highlight
  hCtx.save();
  heartPath(hCtx, 0, -40, 42 * 0.5);
  hCtx.fillStyle = 'rgba(255,255,255,0.14)';
  hCtx.fill();
  hCtx.restore();

  // Orbiting dots
  for (let i = 0; i < 5; i++) {
    const a  = (i / 5) * Math.PI * 2 + t * 0.0018;
    const r  = 62 + Math.sin(t * 0.004 + i) * 5;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r - 8;
    const ps = 3.5 + Math.sin(t * 0.006 + i * 1.3) * 1.5;
    hCtx.beginPath();
    hCtx.arc(px, py, ps, 0, Math.PI * 2);
    hCtx.fillStyle = `hsla(${340 + i * 15}, 90%, 75%, ${0.45 + Math.sin(t * 0.004 + i) * 0.3})`;
    hCtx.fill();
  }

  hCtx.restore();
}

// Custom cursor heart
function drawCursor(x, y) {
  if (x < 0) return;
  bgCtx.save();
  bgCtx.globalAlpha = 0.85;
  heartPath(bgCtx, x, y - 10, 9);
  bgCtx.fillStyle = '#e8547a';
  bgCtx.fill();
  bgCtx.restore();
}

// ══════════════════════════════════════════
//  PARTICLES
// ══════════════════════════════════════════

function spawnParticle(x, y) {
  const palette = ['#e8547a', '#f4a0b8', '#c06090', '#ff88aa', '#ffe0ec'];
  const shapes  = ['heart', 'dot', 'star'];
  particles.push({
    x, y,
    vx:    (Math.random() - 0.5) * 5,
    vy:    -Math.random() * 5.5 - 1.5,
    life:  1,
    decay: Math.random() * 0.02 + 0.011,
    color: palette[Math.floor(Math.random() * palette.length)],
    shape: shapes[Math.floor(Math.random() * shapes.length)],
    size:  Math.random() * 8 + 3,
    rot:   Math.random() * Math.PI * 2,
    rspd:  (Math.random() - 0.5) * 0.15,
  });
}

// ══════════════════════════════════════════
//  FLOATING WORDS
// ══════════════════════════════════════════

const wordList = [
  'I love you', 'always', 'forever', 'only you',
  'my heart', 'Ahmed ♡', 'you & me', 'endlessly'
];

function spawnWord(x, y) {
  words.push({
    x, y,
    text:  wordList[Math.floor(Math.random() * wordList.length)],
    vx:    (Math.random() - 0.5) * 1.6,
    vy:    -Math.random() * 1.4 - 0.6,
    life:  1,
    decay: 0.006,
    size:  Math.random() * 10 + 12,
    hue:   Math.random() * 30 + 330,
  });
}

// ══════════════════════════════════════════
//  BURST — click / tap
// ══════════════════════════════════════════

function burst(x, y, count = 30) {
  for (let i = 0; i < count; i++) spawnParticle(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 40);
  for (let i = 0; i < 8;     i++) spawnWord(x + (Math.random() - 0.5) * 80, y + (Math.random() - 0.5) * 60);
}

// ══════════════════════════════════════════
//  MAIN LOOP
// ══════════════════════════════════════════

function loop(t) {
  requestAnimationFrame(loop);
  bgCtx.clearRect(0, 0, W, H);

  // Stars
  stars.forEach(s => {
    s.ph += s.sp;
    const a = (Math.sin(s.ph) + 1) * 0.5 * 0.6 + 0.08;
    bgCtx.beginPath();
    bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(255, 210, 230, ${a})`;
    bgCtx.fill();
  });

  // Auto-spawn while mouse moves
  if (mouse.x > 0 && Math.random() < 0.045) spawnParticle(mouse.x, mouse.y);
  if (mouse.x > 0 && Math.random() < 0.014) spawnWord(mouse.x + (Math.random() - 0.5) * 40, mouse.y + (Math.random() - 0.5) * 40);

  // Draw & update particles
  particles = particles.filter(p => p.life > 0);
  particles.forEach(p => {
    p.x   += p.vx;
    p.y   += p.vy;
    p.vy  += 0.07;
    p.rot += p.rspd;
    p.life -= p.decay;

    bgCtx.save();
    bgCtx.globalAlpha = Math.max(0, p.life);
    bgCtx.translate(p.x, p.y);
    bgCtx.rotate(p.rot);

    if (p.shape === 'heart') {
      heartPath(bgCtx, 0, -p.size * 0.5, p.size * 0.5);
      bgCtx.fillStyle = p.color;
      bgCtx.fill();
    } else if (p.shape === 'dot') {
      bgCtx.beginPath();
      bgCtx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
      bgCtx.fillStyle = p.color;
      bgCtx.fill();
    } else {
      // star
      bgCtx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 4 * Math.PI / 5) - Math.PI / 2;
        const b = ((i * 4 + 2) * Math.PI / 5) - Math.PI / 2;
        const R = p.size * 0.5, r = R * 0.4;
        if (i === 0) bgCtx.moveTo(Math.cos(a)*R, Math.sin(a)*R);
        else         bgCtx.lineTo(Math.cos(a)*R, Math.sin(a)*R);
        bgCtx.lineTo(Math.cos(b)*r, Math.sin(b)*r);
      }
      bgCtx.closePath();
      bgCtx.fillStyle = p.color;
      bgCtx.fill();
    }
    bgCtx.restore();
  });

  // Draw & update floating words
  words = words.filter(w => w.life > 0);
  words.forEach(w => {
    w.x    += w.vx;
    w.y    += w.vy;
    w.life -= w.decay;
    bgCtx.save();
    bgCtx.globalAlpha  = Math.max(0, w.life * 0.85);
    bgCtx.font         = `italic ${w.size}px 'Cormorant Garamond', serif`;
    bgCtx.fillStyle    = `hsl(${w.hue}, 85%, 78%)`;
    bgCtx.textAlign    = 'center';
    bgCtx.fillText(w.text, w.x, w.y);
    bgCtx.restore();
  });

  // Cursor
  drawCursor(mouse.x, mouse.y);

  // Sticker heart
  drawHeart(t);
}

// ══════════════════════════════════════════
//  EVENTS — mouse
// ══════════════════════════════════════════

document.addEventListener('mousemove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;

  const r  = heartWrap.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width  / 2);
  const dy = e.clientY - (r.top  + r.height / 2);
  onHeart  = Math.sqrt(dx * dx + dy * dy) < 90;
});

document.addEventListener('mouseleave', () => {
  mouse.x = -999; mouse.y = -999;
});

heartWrap.addEventListener('click', () => burst(mouse.x, mouse.y, 40));

celebBtn.addEventListener('click', () => {
  burst(W / 2, H / 2, 70);
  setTimeout(() => burst(W * 0.25, H * 0.4, 30), 180);
  setTimeout(() => burst(W * 0.75, H * 0.4, 30), 360);
});

// ══════════════════════════════════════════
//  EVENTS — touch (mobile)
// ══════════════════════════════════════════

document.addEventListener('touchmove', e => {
  const t  = e.touches[0];
  mouse.x  = t.clientX;
  mouse.y  = t.clientY;
  if (Math.random() < 0.35) spawnParticle(t.clientX, t.clientY);
  if (Math.random() < 0.12) spawnWord(t.clientX, t.clientY);
}, { passive: true });

heartWrap.addEventListener('touchend', e => {
  e.preventDefault();
  burst(W / 2, H / 2, 45);
}, { passive: false });

celebBtn.addEventListener('touchend', e => {
  e.preventDefault();
  celebBtn.click();
}, { passive: false });

// ══════════════════════════════════════════
//  START
// ══════════════════════════════════════════

requestAnimationFrame(loop);