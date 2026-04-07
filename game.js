const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const playerScoreEl = document.getElementById('player-score');
const aiScoreEl = document.getElementById('ai-score');
const gameStatusEl = document.querySelector('#game-section header p');

// Set actual canvas resolution
canvas.width = 400;
canvas.height = 300;

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 7,
    speed: 4,
    dx: 4,
    dy: 4,
    color: '#818cf8'
};

const paddleHeight = 60;
const paddleWidth = 10;

const player = {
    x: 0,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    color: '#6366f1',
    score: 0
};

const ai = {
    x: canvas.width - paddleWidth,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    color: '#c084fc',
    score: 0
};

let gameRunning = false;

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    // Add rounded corners to paddles
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0; // reset shadow
}

function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw Net
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();

    // Draw Paddles
    drawRect(player.x, player.y, player.width, player.height, player.color);
    drawRect(ai.x, ai.y, ai.width, ai.height, ai.color);

    // Draw Ball
    drawCircle(ball.x, ball.y, ball.radius, ball.color);
}

function update() {
    if (!gameRunning) return;

    // Ball movement
    ball.x += ball.dx;
    ball.y += ball.dy;

    // AI movement (simple follow)
    const aiTarget = ball.y - ai.height / 2;
    ai.y += (aiTarget - ai.y) * 0.1;

    // Top and bottom collision
    if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) {
        ball.dy *= -1;
    }

    // Paddle collision
    let selectedPaddle = ball.x < canvas.width / 2 ? player : ai;

    if (collision(ball, selectedPaddle)) {
        // Change direction
        ball.dx *= -1;
        // Increase speed slightly
        ball.speed += 0.1;
    }

    // Score
    if (ball.x - ball.radius < 0) {
        ai.score++;
        aiScoreEl.textContent = ai.score;
        resetBall();
    } else if (ball.x + ball.radius > canvas.width) {
        player.score++;
        playerScoreEl.textContent = player.score;
        resetBall();
    }
}

function collision(b, p) {
    return b.x + b.radius > p.x && b.x - b.radius < p.x + p.width &&
           b.y + b.radius > p.y && b.y - b.radius < p.y + p.height;
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 4;
    ball.dx *= -1;
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Controls
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    player.y = (e.clientY - rect.top) * scaleY - player.height / 2;
});

// Start game on space or click
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && gameSection.classList.contains('hidden') === false) {
        gameRunning = !gameRunning;
        gameStatusEl.textContent = gameRunning ? 'Press space to pause' : 'Press space to resume';
    }
});

// Touch controls for mobile
canvas.addEventListener('touchmove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    player.y = (e.touches[0].clientY - rect.top) * scaleY - player.height / 2;
    e.preventDefault();
}, { passive: false });

// Initial draw
gameLoop();
