const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const overlay = document.getElementById("overlay");

const scoreEl = document.getElementById("score");
const hitsEl = document.getElementById("hits");
const missesEl = document.getElementById("misses");
const timeEl = document.getElementById("time");
const streakEl = document.getElementById("streak");

const difficultySelect = document.getElementById("difficulty");
const timeSelect = document.getElementById("timeSelect");

let running = false;

let score = 0;
let hits = 0;
let misses = 0;
let streak = 0;
let timeLeft = 60;

let timer = null;
let animation = null;

let target = {
    x: 0,
    y: 0,
    radius: 25
};

let direction = 1;
let targetSpeed = 3;

let lastTime = 0;


/* CANVAS */

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width;
    canvas.height = rect.height;

    if (!running) {
        drawBackground();
    }
}

window.addEventListener("resize", resizeCanvas);


/* BACKGROUND */

function drawBackground() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#070707";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,.025)";
    ctx.lineWidth = 1;

    for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}


/* TARGET */

function spawnTarget() {

    const difficulty = difficultySelect.value;

    if (difficulty === "easy") {
        target.radius = 30;
        targetSpeed = 2;
    }

    if (difficulty === "normal") {
        target.radius = 24;
        targetSpeed = 3.5;
    }

    if (difficulty === "hard") {
        target.radius = 18;
        targetSpeed = 5;
    }

    target.x = canvas.width / 2;
    target.y =
        target.radius +
        Math.random() * (canvas.height - target.radius * 2);

    direction = Math.random() > .5 ? 1 : -1;
}


/* DRAW TARGET */

function drawTarget() {

    ctx.beginPath();

    ctx.arc(
        target.x,
        target.y,
        target.radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#39ff88";
    ctx.fill();

    ctx.beginPath();

    ctx.arc(
        target.x,
        target.y,
        target.radius * .55,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle = "#06130b";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();

    ctx.arc(
        target.x,
        target.y,
        target.radius * .2,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#06130b";
    ctx.fill();
}


/* GAME LOOP */

function gameLoop(timestamp) {

    if (!running) return;

    const delta = timestamp - lastTime;
    lastTime = timestamp;

    target.x += direction * targetSpeed * (delta / 16.67);

    if (
        target.x + target.radius >= canvas.width ||
        target.x - target.radius <= 0
    ) {
        direction *= -1;
    }

    drawBackground();
    drawTarget();

    animation = requestAnimationFrame(gameLoop);
}


/* CLICK */

canvas.addEventListener("click", function(event) {

    if (!running) return;

    const rect = canvas.getBoundingClientRect();

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const distance = Math.sqrt(
        Math.pow(mouseX - target.x, 2) +
        Math.pow(mouseY - target.y, 2)
    );

    if (distance <= target.radius) {

        hits++;
        streak++;

        score += 100 + (streak * 10);

        playHitSound();

        spawnTarget();

    } else {

        misses++;
        streak = 0;

        score = Math.max(0, score - 25);
    }

    updateStats();
});


/* SOUND */

function playHitSound() {

    const AudioContext =
        window.AudioContext ||
        window.webkitAudioContext;

    if (!AudioContext) return;

    const audio = new AudioContext();

    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(
        700,
        audio.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        1000,
        audio.currentTime + 0.08
    );

    gain.gain.setValueAtTime(
        0.12,
        audio.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + 0.1
    );

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    oscillator.stop(audio.currentTime + 0.1);
}


/* STATS */

function updateStats() {

    scoreEl.textContent = score;
    hitsEl.textContent = hits;
    missesEl.textContent = misses;
    streakEl.textContent = streak;
    timeEl.textContent = timeLeft;
}


/* START */

function startTraining() {

    clearInterval(timer);
    cancelAnimationFrame(animation);

    running = true;

    score = 0;
    hits = 0;
    misses = 0;
    streak = 0;

    timeLeft = Number(timeSelect.value);

    overlay.style.display = "none";

    spawnTarget();
    updateStats();

    lastTime = performance.now();

    animation = requestAnimationFrame(gameLoop);

    timer = setInterval(() => {

        timeLeft--;

        updateStats();

        if (timeLeft <= 0) {
            finishTraining();
        }

    }, 1000);
}


/* FINISH */

function finishTraining() {

    running = false;

    clearInterval(timer);
    cancelAnimationFrame(animation);

    overlay.style.display = "flex";

    overlay.querySelector("h2").textContent = "TREINO FINALIZADO";

    overlay.querySelector("p").textContent =
        `Score final: ${score} • Acertos: ${hits}`;

    startBtn.textContent = "JOGAR NOVAMENTE";
}


/* RESET */

function resetTraining() {

    running = false;

    clearInterval(timer);
    cancelAnimationFrame(animation);

    score = 0;
    hits = 0;
    misses = 0;
    streak = 0;

    timeLeft = Number(timeSelect.value);

    startBtn.textContent = "INICIAR TREINO";

    overlay.style.display = "flex";

    overlay.querySelector("h2").textContent = "PRONTO?";

    overlay.querySelector("p").textContent =
        "Clique em iniciar para começar o treino.";

    updateStats();
    drawBackground();
}


/* BUTTON */

startBtn.addEventListener("click", startTraining);

timeSelect.addEventListener("change", () => {

    if (!running) {
        timeLeft = Number(timeSelect.value);
        updateStats();
    }

});


/* START */

resizeCanvas();
updateStats();