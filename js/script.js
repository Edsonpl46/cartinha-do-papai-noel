const body = document.body;
const openButton = document.getElementById('openLetter');
const envelopeWrap = document.getElementById('envelopeWrap');
const flap = document.getElementById('flap');
const seal = document.getElementById('seal');
const letterView = document.getElementById('letterView');
const paragraphs = [...document.querySelectorAll('#letterBody p')];
const snowToggle = document.getElementById('snowToggle');
const snowLabel = document.getElementById('snowLabel');
const musicToggle = document.getElementById('musicToggle');
const toast = document.getElementById('toast');

let opened = false;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 2600);
}

openButton.addEventListener('click', () => {
  if (opened) return;
  opened = true;
  openButton.disabled = true;

  seal.style.transform = 'translate(-50%, -50%) scale(1.35) rotate(-18deg)';
  seal.style.opacity = '0';
  flap.style.transform = 'rotateX(180deg)';
  envelopeWrap.style.animation = 'none';

  setTimeout(() => {
    body.classList.add('show');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => letterView.classList.add('ready'))
    );
    paragraphs.forEach((p, i) =>
      setTimeout(() => p.classList.add('visible'), 550 + i * 420)
    );
    setTimeout(
      () => letterView.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      250
    );
  }, 650);
});

snowToggle.addEventListener('click', () => {
  snowPaused = !snowPaused;
  snowLabel.textContent = snowPaused ? 'Neve pausada' : 'Neve ligada';
  snowToggle.setAttribute('aria-label', snowPaused ? 'Retomar neve' : 'Pausar neve');
});

musicToggle.addEventListener('click', () => {
  showToast('A trilha de piano estará disponível em uma próxima versão.');
});

// Neve leve em canvas, com pausa e adaptação ao tamanho da tela.
const canvas = document.getElementById('snow');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let flakes = [];
let snowPaused = false;
let raf;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(95, Math.floor(width / 13));
  flakes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 0.6 + Math.random() * 1.8,
    v: 0.35 + Math.random() * 0.8,
    drift: (Math.random() - 0.5) * 0.35,
    a: 0.22 + Math.random() * 0.5
  }));
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  if (!snowPaused) {
    for (const f of flakes) {
      f.y += f.v;
      f.x += f.drift + Math.sin(f.y * 0.009) * 0.12;
      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 247, 225, ${f.a})`;
      ctx.fill();
    }
  }
  raf = requestAnimationFrame(draw);
}

window.addEventListener('resize', resize, { passive: true });
resize();
draw();

document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelAnimationFrame(raf);
  else draw();
});
