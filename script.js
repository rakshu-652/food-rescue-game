const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const foodDisplay = document.getElementById("foodCount");
const livesDisplay = document.getElementById("lives");
const message = document.getElementById("gameMessage");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

let score = 0;
let foodCount = 0;
let lives = 3;
let running = false;
let paused = false;
let gameOver = false;

const ground = 420;

const player = {
    x: 70,
    y: 340,
    width: 45,
    height: 65,
    speed: 5,
    velocityY: 0,
    jumping: false
};

const keys = {};

const foods = [
    { x: 180, y: 375, emoji: "🍎", collected: false },
    { x: 290, y: 375, emoji: "🥕", collected: false },
    { x: 410, y: 375, emoji: "🍞", collected: false },
    { x: 530, y: 375, emoji: "🥛", collected: false },
    { x: 650, y: 375, emoji: "🍌", collected: false }
];

function drawBackground() {
    // Sky
    ctx.fillStyle = "#A8E6FF";
    ctx.fillRect(0, 0, 900, 500);

    // Sun
    ctx.fillStyle = "#FFD93D";
    ctx.beginPath();
    ctx.arc(800, 65, 35, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    ctx.font = "45px Arial";
    ctx.fillText("☁️", 100, 90);
    ctx.fillText("☁️", 450, 110);

    // Restaurant
    ctx.fillStyle = "#FFADAD";
    ctx.fillRect(30, 240, 180, 180);

    ctx.fillStyle = "#C0392B";
    ctx.fillRect(20, 220, 200, 30);

    ctx.fillStyle = "white";
    ctx.font = "bold 19px Arial";
    ctx.fillText("RESTAURANT", 45, 275);

    ctx.font = "45px Arial";
    ctx.fillText("🍽️", 90, 350);

    // Supermarket
    ctx.fillStyle = "#FFD6A5";
    ctx.fillRect(290, 250, 180, 170);

    ctx.fillStyle = "#E67E22";
    ctx.fillRect(280, 230, 200, 30);

    ctx.fillStyle = "#263238";
    ctx.font = "bold 18px Arial";
    ctx.fillText("SUPERMARKET", 300, 280);

    ctx.font = "45px Arial";
    ctx.fillText("🛒", 355, 355);

    // Donation centre
    ctx.fillStyle = "#B7E4C7";
    ctx.fillRect(730, 240, 150, 180);

    ctx.fillStyle = "#2D6A4F";
    ctx.fillRect(720, 220, 170, 30);

    ctx.fillStyle = "white";
    ctx.font = "bold 16px Arial";
    ctx.fillText("DONATE", 765, 275);

    ctx.font = "45px Arial";
    ctx.fillText("🏠", 780, 355);

    // Ground
    ctx.fillStyle = "#65B741";
    ctx.fillRect(0, ground, 900, 80);

    ctx.fillStyle = "#387A35";
    ctx.fillRect(0, ground, 900, 8);
}

function drawFoods() {
    foods.forEach(food => {
        if (!food.collected) {
            ctx.font = "32px Arial";
            ctx.fillText(food.emoji, food.x, food.y);
        }
    });
}

function drawPlayer() {
    ctx.font = "48px Arial";
    ctx.fillText("🦸", player.x, player.y + 45);
}

function drawInstructions() {
    ctx.fillStyle = "#245C43";
    ctx.font = "bold 17px Arial";
    ctx.fillText("COLLECT FOOD AND DELIVER IT!", 280, 30);
}

function updatePlayer() {
    if (keys["ArrowRight"] || keys["d"]) {
        player.x += player.speed;
    }

    if (keys["ArrowLeft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if (player.jumping) {
        player.y += player.velocityY;
        player.velocityY += 0.6;

        if (player.y >= 340) {
            player.y = 340;
            player.velocityY = 0;
            player.jumping = false;
        }
    }

    player.x = Math.max(0, Math.min(855, player.x));
}

function checkFoodCollection() {
    foods.forEach(food => {
        if (
            !food.collected &&
            Math.abs(player.x - food.x) < 40 &&
            Math.abs(player.y - 340) < 55
        ) {
            food.collected = true;
            foodCount++;
            score += 10;

            scoreDisplay.textContent = score;
            foodDisplay.textContent = foodCount;
        }
    });
}

function checkDelivery() {
    if (player.x > 730 && foodCount > 0) {
        score += foodCount * 20;

        alert(
            "🎉 Food successfully delivered!\n" +
            "Bonus points earned!\n" +
            "Total Score: " + score
        );

        foods.forEach(food => food.collected = false);

        foodCount = 0;
        player.x = 70;

        scoreDisplay.textContent = score;
        foodDisplay.textContent = foodCount;

        if (score >= 150) {
            winGame();
        }
    }
}

function winGame() {
    running = false;
    gameOver = true;

    message.style.display = "block";
    message.innerHTML = `
        <h2>🏆 YOU ARE A FOOD HERO!</h2>
        <p>You completed your food rescue mission!</p>
        <p>Final Score: ${score}</p>
        <button onclick="location.reload()">PLAY AGAIN 🔄</button>
    `;
}

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawInstructions();
    drawFoods();
    drawPlayer();
}

function gameLoop() {
    if (!running || paused) return;

    updatePlayer();
    checkFoodCollection();
    checkDelivery();
    drawGame();

    if (running && !paused) {
        requestAnimationFrame(gameLoop);
    }
}

function startGame() {
    if (gameOver) return;

    message.style.display = "none";
    running = true;
    paused = false;
    pauseBtn.textContent = "⏸ Pause";

    gameLoop();
}

startBtn.addEventListener("click", startGame);

pauseBtn.addEventListener("click", () => {
    if (!running && !paused) return;

    paused = !paused;

    if (paused) {
        pauseBtn.textContent = "▶ Resume";
    } else {
        pauseBtn.textContent = "⏸ Pause";
        gameLoop();
    }
});

restartBtn.addEventListener("click", () => {
    location.reload();
});

document.addEventListener("keydown", event => {
    keys[event.key] = true;

    if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(event.key)
    ) {
        event.preventDefault();
    }

    if (
        (event.key === "ArrowUp" || event.key === " ") &&
        !player.jumping &&
        running &&
        !paused
    ) {
        player.jumping = true;
        player.velocityY = -12;
    }
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
});

// Initial game screen
drawGame();
