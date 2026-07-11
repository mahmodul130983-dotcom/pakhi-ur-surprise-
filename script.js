// ==============================
// Bubble Shooter - Part 1
// ==============================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const levelElement = document.getElementById("level");
const shotsElement = document.getElementById("shots");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const RADIUS = 20;
const ROWS = 8;
const COLS = 10;

let score = 0;
let level = 1;
let shots = 0;

const COLORS = [
    "#ff5252",
    "#42a5f5",
    "#66bb6a",
    "#ffca28",
    "#ab47bc",
    "#ff7043"
];

let grid = [];

class Bubble {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.radius = RADIUS;
    }

    draw() {
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        ctx.closePath();
    }
}

const shooter = {
    x: WIDTH / 2,
    y: HEIGHT - 40,
    angle: -Math.PI / 2,
    bubble: null
};

function randomColor() {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function createShooterBubble() {
    shooter.bubble = new Bubble(
        shooter.x,
        shooter.y,
        randomColor()
    );
}

function createGrid() {

    grid = [];

    for (let row = 0; row < ROWS; row++) {

        let arr = [];

        for (let col = 0; col < COLS; col++) {

            const offset = (row % 2) * RADIUS;

            const x = col * RADIUS * 2 + RADIUS + offset;
            const y = row * 35 + RADIUS + 10;

            arr.push(
                new Bubble(x, y, randomColor())
            );
        }

        grid.push(arr);
    }

}

function drawGrid() {

    for (let row of grid) {

        for (let bubble of row) {

            bubble.draw();

        }

    }

}

function drawShooter() {

    ctx.beginPath();

    ctx.lineWidth = 5;
    ctx.strokeStyle = "#444";

    ctx.moveTo(shooter.x, shooter.y);

    const gunX =
        shooter.x + Math.cos(shooter.angle) * 50;

    const gunY =
        shooter.y + Math.sin(shooter.angle) * 50;

    ctx.lineTo(gunX, gunY);

    ctx.stroke();

    ctx.closePath();

    shooter.bubble.draw();

}

function updateUI() {

    scoreElement.textContent = score;
    levelElement.textContent = level;
    shotsElement.textContent = shots;

}

function gameLoop() {

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawGrid();

updateFlyingBubble();

drawFlyingBubble();

drawAimLine();

drawShooter();

updateUI();

    requestAnimationFrame(gameLoop);

}

createGrid();

createShooterBubble();

gameLoop();
// ==============================
// Bubble Shooter - Part 2
// Aim Control (Mouse + Touch)
// ==============================

// Mouse Aim
canvas.addEventListener("mousemove", function (e) {

    const rect = canvas.getBoundingClientRect();

    const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);

    shooter.angle = Math.atan2(
        mouseY - shooter.y,
        mouseX - shooter.x
    );

    // Prevent aiming downward
    if (shooter.angle > 0) {
        shooter.angle = 0;
    }

});

// Mobile Touch Aim
canvas.addEventListener("touchmove", function (e) {

    e.preventDefault();

    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();

    const touchX = (touch.clientX - rect.left) * (canvas.width / rect.width);
    const touchY = (touch.clientY - rect.top) * (canvas.height / rect.height);

    shooter.angle = Math.atan2(
        touchY - shooter.y,
        touchX - shooter.x
    );

    if (shooter.angle > 0) {
        shooter.angle = 0;
    }

}, { passive: false });


// Aim Line
function drawAimLine() {

    ctx.beginPath();

    ctx.setLineDash([8, 8]);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;

    ctx.moveTo(shooter.x, shooter.y);

    ctx.lineTo(
        shooter.x + Math.cos(shooter.angle) * 150,
        shooter.y + Math.sin(shooter.angle) * 150
    );

    ctx.stroke();

    ctx.setLineDash([]);

}
// ==============================
// Bubble Shooter - Part 3
// Shooting & Movement
// ==============================

let flyingBubble = null;
const BUBBLE_SPEED = 8;

// Shoot Function
function shootBubble() {

    if (flyingBubble !== null) return;

    flyingBubble = {
        x: shooter.bubble.x,
        y: shooter.bubble.y,
        color: shooter.bubble.color,
        radius: RADIUS,
        dx: Math.cos(shooter.angle) * BUBBLE_SPEED,
        dy: Math.sin(shooter.angle) * BUBBLE_SPEED
    };

    shots++;

    createShooterBubble();

}

// Mouse Click
canvas.addEventListener("click", shootBubble);

// Mobile Tap
canvas.addEventListener("touchend", function () {
    shootBubble();
});

// Update Flying Bubble
function updateFlyingBubble() {

    if (!flyingBubble) return;

    flyingBubble.x += flyingBubble.dx;
    flyingBubble.y += flyingBubble.dy;

    // Left Wall
    if (flyingBubble.x <= RADIUS) {
        flyingBubble.x = RADIUS;
        flyingBubble.dx *= -1;
    }

    // Right Wall
    if (flyingBubble.x >= WIDTH - RADIUS) {
        flyingBubble.x = WIDTH - RADIUS;
        flyingBubble.dx *= -1;
    }

    // Top Wall
    if (flyingBubble.y <= RADIUS) {

        flyingBubble.y = RADIUS;

        // Part 4-এ এখানে Grid-এ বসবে
        flyingBubble = null;

        createShooterBubble();

    }

}

// Draw Flying Bubble
function drawFlyingBubble() {

    if (!flyingBubble) return;

    ctx.beginPath();

    ctx.arc(
        flyingBubble.x,
        flyingBubble.y,
        flyingBubble.radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = flyingBubble.color;
    ctx.fill();

    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.closePath();

}
// ==============================
// Bubble Shooter - Part 4A
// Collision + Snap To Grid
// ==============================

// Distance between two points
function distance(x1, y1, x2, y2) {
    return Math.sqrt(
        (x2 - x1) * (x2 - x1) +
        (y2 - y1) * (y2 - y1)
    );
}

// Check collision with grid bubbles
function checkCollision() {

    if (!flyingBubble) return false;

    for (let r = 0; r < grid.length; r++) {

        for (let c = 0; c < grid[r].length; c++) {

            const bubble = grid[r][c];

            if (!bubble) continue;

            const d = distance(
                flyingBubble.x,
                flyingBubble.y,
                bubble.x,
                bubble.y
            );

            if (d <= RADIUS * 2 - 2) {

                snapBubble();

                return true;

            }

        }

    }

    return false;

}

// Snap bubble into nearest grid cell
function snapBubble() {

    let row = Math.round(
        (flyingBubble.y - (RADIUS + 10)) / 35
    );

    row = Math.max(
        0,
        Math.min(row, ROWS - 1)
    );

    const offset = (row % 2) * RADIUS;

    let col = Math.round(
        (flyingBubble.x - offset - RADIUS) /
        (RADIUS * 2)
    );

    col = Math.max(
        0,
        Math.min(col, COLS - 1)
    );

    const x =
        col * RADIUS * 2 +
        RADIUS +
        offset;

    const y =
        row * 35 +
        RADIUS +
        10;

    grid[row][col] = new Bubble(
        x,
        y,
        flyingBubble.color
    );

    flyingBubble = null;

    createShooterBubble();

}
