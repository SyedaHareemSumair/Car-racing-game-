const score = document.querySelector('.score');
const highScore = document.querySelector('.highScore');
const startScreen = document.querySelector('.startScreen');
const gameArea = document.querySelector('.gameArea');
const ClickToStart = document.querySelector('.ClickToStart');

ClickToStart.addEventListener('click', Start);
document.addEventListener('keydown', keydown);
document.addEventListener('keyup', keyup);

/* 🎵 MUSIC */
let music = document.getElementById("bgMusic");
music.volume = 0.3;

let keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
};

/* PLAYER */
let player = {
    speed: 6,
    score: 0,
    highScore: 0,
    isStart: false,
    lastScoreTime: 0
};

function keydown(e) { keys[e.key] = true; }
function keyup(e) { keys[e.key] = false; }

/* START GAME */
function Start() {
    gameArea.innerHTML = "";
    startScreen.classList.add('hide');

    player.isStart = true;
    player.score = 0;
    player.speed = 6;
    player.lastScoreTime = Date.now();

    // 🎵 START MUSIC
    music.currentTime = 0;
    music.play().catch(() => {}); // safe play

    window.requestAnimationFrame(Play);

    /* ROAD */
    for (let i = 0; i < 6; i++) {
        let line = document.createElement('div');
        line.classList.add('roadLines');
        line.y = i * 150;
        line.style.top = line.y + "px";
        gameArea.appendChild(line);
    }

    /* ENEMY CARS */
    for (let i = 0; i < 4; i++) {
        let enemy = document.createElement('div');
        enemy.classList.add('Opponents');
        enemy.y = (i + 1) * -300;
        enemy.style.top = enemy.y + "px";
        enemy.style.left = Math.random() * 350 + "px";
        gameArea.appendChild(enemy);
    }

    /* PLAYER CAR */
    let car = document.createElement('div');
    car.classList.add('car');
    gameArea.appendChild(car);

    player.x = 180;
    player.y = 500;
}

/* GAME LOOP */
function Play() {
    let car = document.querySelector('.car');
    let road = gameArea.getBoundingClientRect();

    if (player.isStart) {

        moveLines();
        moveOpponents(car);

        /* CONTROLS */
        if (keys.ArrowUp) player.y -= player.speed;
        if (keys.ArrowDown) player.y += player.speed;
        if (keys.ArrowLeft) player.x -= player.speed;
        if (keys.ArrowRight) player.x += player.speed;

        /* LIMITS */
        player.x = Math.max(0, Math.min(player.x, 350));
        player.y = Math.max(0, Math.min(player.y, road.height - 100));

        /* APPLY POSITION */
        car.style.top = player.y + "px";
        car.style.left = player.x + "px";

        /* EFFECTS */
        car.style.transform = `
            rotate(${keys.ArrowLeft ? -10 : keys.ArrowRight ? 10 : 0}deg)
            scale(${1 + player.speed / 120})
        `;

        car.style.boxShadow = `0 0 ${15 + player.speed * 2}px red`;
        gameArea.style.backgroundPositionY = player.score + "px";

        /* SCORE SYSTEM */
        let currentTime = Date.now();

        if (currentTime - player.lastScoreTime > 120) {
            player.score++;
            player.speed += 0.02;
            player.lastScoreTime = currentTime;
        }

        /* HIGH SCORE */
        if (player.score > player.highScore) {
            player.highScore = player.score;
        }

        score.innerHTML = "Score: " + player.score;
        highScore.innerHTML = "HighScore: " + player.highScore;

        window.requestAnimationFrame(Play);
    }
}

/* ROAD MOVEMENT */
function moveLines() {
    document.querySelectorAll('.roadLines').forEach(line => {
        if (line.y > 800) {
            line.y = -150;
        }
        line.y += player.speed;
        line.style.top = line.y + "px";
    });
}

/* ENEMY MOVEMENT */
function moveOpponents(car) {
    document.querySelectorAll('.Opponents').forEach(enemy => {

        if (!player.isStart) return;

        if (isCollide(car, enemy)) {
            endGame();
        }

        if (enemy.y > 800) {
            enemy.y = -300;
            enemy.style.left = Math.random() * 350 + "px";
        }

        enemy.y += player.speed;
        enemy.style.top = enemy.y + "px";
    });
}

/* COLLISION */
function isCollide(a, b) {
    let aRect = a.getBoundingClientRect();
    let bRect = b.getBoundingClientRect();

    let marginX = 10;
    let marginY = 15;

    return !(
        (aRect.bottom - marginY < bRect.top + marginY) ||
        (aRect.top + marginY > bRect.bottom - marginY) ||
        (aRect.right - marginX < bRect.left + marginX) ||
        (aRect.left + marginX > bRect.right - marginX)
    );
}

/* GAME OVER */
function endGame() {

    if (!player.isStart) return; // 🔥 duplicate call stop

    player.isStart = false;

    // 🎵 STOP MUSIC (FINAL FIX)
    music.pause();
    music.currentTime = 0;

    startScreen.classList.remove('hide');
    startScreen.innerHTML = `
        <h2>💀 GAME OVER</h2>
        <p>Score: ${player.score}</p>
        <p class="restartBtn">Tap to Restart</p>
    `;

    document.querySelector('.restartBtn').addEventListener('click', () => {
        Start();
    });
}