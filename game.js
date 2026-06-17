const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');

const COLORS = [
  '#7c6eff',
  '#ff6e9c',
  '#6ecfff',
  '#5fffa0',
  '#ffb86e',
  '#ff6e6e',
  '#c46eff'
];

let bubbles = [];
let particles = [];
let score = 0;
let missed = 0;
let level = 1;
let animId;
let spawnTimer = 0;
let gameRunning = false;

function createBubble() {
  const r = 18 + Math.random() * 22;
  const x = r + Math.random() * (canvas.width - r * 2);
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  return {
    x,
    y: canvas.height + r,
    r,
    color,
    speed: 0.6 + Math.random() * 0.8 + level * 0.15,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.02 + Math.random() * 0.02
  };
}

function createParticles(x, y, color) {
  return Array.from({ length: 8 }, () => ({
    x,
    y,
    color,
    vx: (Math.random() - 0.5) * 5,
    vy: (Math.random() - 0.5) * 5,
    life: 1
  }));
}

function drawBubble(b) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fillStyle = b.color + '55';
  ctx.fill();
  ctx.strokeStyle = b.color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fill();
  ctx.restore();
}

function update() {
  spawnTimer++;
  const spawnInterval = Math.max(40, 90 - level * 8);
  if (spawnTimer >= spawnInterval) {
    bubbles.push(createBubble());
    spawnTimer = 0;
  }

  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.wobble += b.wobbleSpeed;
    b.x += Math.sin(b.wobble) * 0.6;
    b.y -= b.speed;
    if (b.y + b.r < 0) {
      bubbles.splice(i, 1);
      missed++;
      document.getElementById('missed').textContent = missed;
      if (missed >= 5) {
        endGame();
        return;
      }
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.life -= 0.04;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }

  level = 1 + Math.floor(score / 10);
  document.getElementById('level').textContent = level;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  bubbles.forEach(drawBubble);
  particles.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  });
}

function loop() {
  if (!gameRunning) return;
  update();
  draw();
  animId = requestAnimationFrame(loop);
}

const stopButton = document.getElementById('stop-button');

function startGame() {
  bubbles = [];
  particles = [];
  score = 0;
  missed = 0;
  level = 1;
  spawnTimer = 0;
  document.getElementById('score').textContent = 0;
  document.getElementById('missed').textContent = 0;
  document.getElementById('level').textContent = 1;
  overlay.style.display = 'none';
  stopButton.hidden = false;
  gameRunning = true;
  loop();
}

function stopGame() {
  if (!gameRunning) return;
  gameRunning = false;
  cancelAnimationFrame(animId);
  stopButton.hidden = true;
  overlay.style.display = 'flex';
  overlay.innerHTML = `
    <h2>Game Paused</h2>
    <p>Your score: <strong style="color:#7c6eff">${score}</strong></p>
    <p>Resume playing or restart from the beginning.</p>
    <div class="overlay-actions">
      <button onclick="resumeGame()">Resume</button>
      <button onclick="startGame()">Restart</button>
    </div>
  `;
}

function resumeGame() {
  if (gameRunning) return;
  overlay.style.display = 'none';
  stopButton.hidden = false;
  gameRunning = true;
  loop();
}

function endGame() {
  gameRunning = false;
  cancelAnimationFrame(animId);
  stopButton.hidden = true;
  overlay.style.display = 'flex';
  overlay.innerHTML = `
    <h2>Game Over!</h2>
    <p>Final score: <strong style="color:#7c6eff">${score}</strong></p>
    <p>Level reached: <strong style="color:#7c6eff">${level}</strong></p>
    <button onclick="startGame()">Play Again</button>
  `;
}

canvas.addEventListener('click', function(e) {
  if (!gameRunning) return;
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const my = (e.clientY - rect.top) * (canvas.height / rect.height);
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    const dx = mx - b.x;
    const dy = my - b.y;
    if (dx * dx + dy * dy < b.r * b.r) {
      particles.push(...createParticles(b.x, b.y, b.color));
      bubbles.splice(i, 1);
      score++;
      document.getElementById('score').textContent = score;
      break;
    }
  }
});