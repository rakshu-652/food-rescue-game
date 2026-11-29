// ==========================================
// FOOD RESCUE - SAVE FOOD, FEED LIVES
// 2D CARTOON ADVENTURE GAME
// ==========================================

const $ = id => document.getElementById(id);

const startScreen = $("startScreen");
const gameScreen = $("gameScreen");
const winScreen = $("winScreen");

const player = $("player");
const environment = $("environment");

let score = 0;
let inventory = 0;
let meals = 0;
let delivered = 0;
let mission = 0;

let running = false;
let paused = false;
let panelOpen = false;

let playerX = 43;
let playerY = 45;

let gameMinutes = 8 * 60;
let expiryTime = 45;
let expiryTimer = null;
let clockTimer = null;

let keys = {};

const foodItems = $("foodItems");

const missions = [
    {
        title: "MISSION 1: RESTAURANT RESCUE",
        description: "Meet the chef and rescue 5 portions of safe surplus food.",
        progress: "0 / 5"
    },
    {
        title: "MISSION 2: SUPERMARKET RESCUE",
        description: "Rescue 5 eligible food items before their expiry countdown.",
        progress: "0 / 5"
    },
    {
        title: "MISSION 3: COMMUNITY KITCHEN",
        description: "Take your rescued food to the chef and prepare 10 meals.",
        progress: "0 / 10"
    },
    {
        title: "MISSION 4: DONATION CENTRE",
        description: "Deliver 10 freshly prepared meals to a shelter home.",
        progress: "0 / 10"
    },
    {
        title: "MISSION 5: FLOOD EMERGENCY",
        description: "Deliver 10 emergency meal boxes to flood-affected families.",
        progress: "0 / 10"
    }
];

const foodEmoji = ["🍎", "🥕", "🍞", "🥛", "🍌", "🥪", "🥬", "🍚", "🥔", "🍊"];

// ------------------------------------------
// START GAME
// ------------------------------------------

$("startBtn").addEventListener("click", () => {
    startScreen.hidden = true;
    gameScreen.hidden = false;

    running = true;

    showMission();
    updateDisplay();
    drawPlayer();

    showMessage(
        "WELCOME, FOOD HERO! 🌍",
        "Your mission is to rescue safe surplus food, prepare meals and help people facing hunger."
    );

    startClock();
});

$("instructionsBtn").addEventListener("click", () => {
    const instructions = $("instructions");
    instructions.hidden = !instructions.hidden;
});

// ------------------------------------------
// MISSION DISPLAY
// ------------------------------------------

function showMission() {
    const current = missions[mission];

    $("missionTitle").textContent = current.title;
    $("missionText").textContent = current.description;
    $("missionProgress").textContent = current.progress;
}

function updateProgress(value) {
    missions[mission].progress = value;
    $("missionProgress").textContent = value;
}

function updateDisplay() {
    $("score").textContent = score;
    $("inventory").textContent = inventory + meals;
    $("foodCount").textContent = inventory + meals;
    $("foodItems").setAttribute("aria-label", "Food items");
}

// ------------------------------------------
// GAME CLOCK AND DAY-NIGHT CYCLE
// ------------------------------------------

function startClock() {
    clearInterval(clockTimer);

    clockTimer = setInterval(() => {
        if (!running || paused) return;

        gameMinutes += 5;

        const hours = Math.floor(gameMinutes / 60) % 24;
        const minutes = gameMinutes % 60;

        const suffix = hours >= 12 ? "PM" : "AM";
        const displayHour = hours % 12 || 12;

        $("gameTime").textContent =
            String(displayHour).padStart(2, "0") + ":" +
            String(minutes).padStart(2, "0") + " " + suffix;

        updateDayNight();
    }, 3000);
}

function updateDayNight() {
    const hour = Math.floor(gameMinutes / 60) % 24;

    if (hour >= 6 && hour < 17) {
        environment.className = "environment";
        $("sky").textContent = "☀️";
    } else if (hour >= 17 && hour < 19) {
        environment.className = "environment evening";
        $("sky").textContent = "🌇";
    } else {
        environment.className = "environment night";
        $("sky").textContent = "🌙 ⭐";
    }
}

// ------------------------------------------
// PLAYER MOVEMENT
// ------------------------------------------

function drawPlayer() {
    player.style.left = playerX + "%";
    player.style.top = playerY + "%";
}

function movePlayer(direction) {
    if (!running || paused || panelOpen) return;

    const speed = 3;

    if (direction === "up") playerY -= speed;
    if (direction === "down") playerY += speed;
    if (direction === "left") playerX -= speed;
    if (direction === "right") playerX += speed;

    playerX = Math.max(2, Math.min(94, playerX));
    playerY = Math.max(5, Math.min(82, playerY));

    drawPlayer();
}

document.addEventListener("keydown", event => {
    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
        .includes(event.key)
    ) {
        event.preventDefault();
    }

    keys[event.key.toLowerCase()] = true;

    if (event.key === " " && running && !paused) {
        interact();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

function movementLoop() {
    if (running && !paused && !panelOpen) {
        if (keys["arrowup"] || keys["w"]) movePlayer("up");
        if (keys["arrowdown"] || keys["s"]) movePlayer("down");
        if (keys["arrowleft"] || keys["a"]) movePlayer("left");
        if (keys["arrowright"] || keys["d"]) movePlayer("right");
    }

    requestAnimationFrame(movementLoop);
}

movementLoop();

// On-screen movement buttons

document.querySelectorAll("[data-move]").forEach(button => {
    const direction = button.dataset.move;

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        keys["button-" + direction] = true;
    });

    button.addEventListener("pointerup", () => {
        keys["button-" + direction] = false;
    });

    button.addEventListener("pointerleave", () => {
        keys["button-" + direction] = false;
    });

    button.addEventListener("pointercancel", () => {
        keys["button-" + direction] = false;
    });
});

const originalMovementLoop = movementLoop;

// ------------------------------------------
// LOCATION DETECTION
// ------------------------------------------

const locations = {
    restaurant: { x: 15, y: 30, radius: 15 },
    supermarket: { x: 85, y: 30, radius: 15 },
    kitchen: { x: 15, y: 82, radius: 15 },
    shelter: { x: 85, y: 82, radius: 15 },
    floodCamp: { x: 50, y: 82, radius: 17 }
};

function getNearestLocation() {
    let nearest = null;
    let smallestDistance = Infinity;

    for (const [name, position] of Object.entries(locations)) {
        const distance = Math.hypot(
            playerX - position.x,
            playerY - position.y
        );

        if (distance < smallestDistance) {
            smallestDistance = distance;
            nearest = name;
        }
    }

    if (smallestDistance < 19) return nearest;

    return null;
}

// ------------------------------------------
// INTERACTION PANEL
// ------------------------------------------

function showPanel(title, content, buttons) {
    panelOpen = true;

    $("panelTitle").textContent = title;
    $("panelContent").innerHTML = content;

    const actions = $("panelActions");
    actions.innerHTML = "";

    buttons.forEach(item => {
        const button = document.createElement("button");
        button.textContent = item.label;

        button.addEventListener("click", item.action);

        actions.appendChild(button);
    });

    $("interactionPanel").hidden = false;
}

function closePanel() {
    $("interactionPanel").hidden = true;
    panelOpen = false;
}

$("closePanel").addEventListener("click", closePanel);

// ------------------------------------------
// INTERACT WITH LOCATIONS
// ------------------------------------------

function interact() {
    if (!running || paused || panelOpen) return;

    const location = getNearestLocation();

    if (!location) {
        showMessage(
            "EXPLORE THE WORLD! 🗺️",
            "Move closer to a building or character to interact."
        );
        return;
    }

    if (location === "restaurant") restaurantMission();
    if (location === "supermarket") supermarketMission();
    if (location === "kitchen") kitchenMission();
    if (location === "shelter") shelterMission();
    if (location === "floodCamp") floodMission();
}

$("interactBtn").addEventListener("click", interact);

// ------------------------------------------
// MISSION 1 - RESTAURANT
// ------------------------------------------

let restaurantFood = 0;

function restaurantMission() {
    if (mission !== 0) {
        showMessage("RESTAURANT", "You have completed the restaurant rescue mission.");
        return;
    }

    showPanel(
        "🏨 RESTAURANT KITCHEN",
        `
        <p>👨‍🍳 Chef: Welcome, Food Hero!</p>
        <p>We have safe, untouched surplus food after serving our customers.</p>
        <h3>Food rescued: ${restaurantFood}/5</h3>
        `,
        [
            {
                label: "Collect Surplus Food 🍱",
                action: collectRestaurantFood
            }
        ]
    );
}

function collectRestaurantFood() {
    if (restaurantFood >= 5) return;

    restaurantFood++;
    inventory++;
    score += 10;

    updateDisplay();
    updateProgress(restaurantFood + " / 5");

    if (restaurantFood === 5) {
        closePanel();
        mission = 1;
        showMission();

        showMessage(
            "RESTAURANT MISSION COMPLETED! 🎉",
            "You rescued 5 portions of safe surplus food. Now visit the supermarket!"
        );
    } else {
        restaurantMission();
    }
}

// ------------------------------------------
// MISSION 2 - SUPERMARKET
// ------------------------------------------

let supermarketFood = 0;

function supermarketMission() {
    if (mission !== 1) {
        showMessage("SUPERMARKET", "Complete the previous mission first.");
        return;
    }

    showPanel(
        "🏪 SUPERMARKET RESCUE",
        `
        <p>🧑‍💼 Manager: Some food products are nearing their expiry dates!</p>
        <p>Collect eligible products before the countdown ends.</p>
        <h3>⏳ Time left: <span id="expiryDisplay">${expiryTime}</span> seconds</h3>
        <h3>Products rescued: ${supermarketFood}/5</h3>
        `,
        [
            {
                label: "Start Rescue! 🥕",
                action: collectSupermarketFood
            }
        ]
    );

    if (!expiryTimer) {
        expiryTimer = setInterval(() => {
            if (!running || paused || mission !== 1) return;

            expiryTime--;

            const display = $("expiryDisplay");

            if (display) display.textContent = expiryTime;

            if (expiryTime <= 0 && supermarketFood < 5) {
                clearInterval(expiryTimer);
                expiryTimer = null;
                closePanel();

                showMessage(
                    "TIME IS UP! ⏰",
                    "Some products were not rescued in time. Start the supermarket mission again."
                );

                expiryTime = 45;
            }
        }, 1000);
    }
}

function collectSupermarketFood() {
    if (mission !== 1 || supermarketFood >= 5) return;

    supermarketFood++;
    inventory++;
    score += 15;

    updateDisplay();
    updateProgress(supermarketFood + " / 5");

    if (supermarketFood === 5) {
        clearInterval(expiryTimer);
        expiryTimer = null;

        closePanel();

        mission = 2;
        gameMinutes = 18 * 60;
        updateDayNight();
        showMission();

        showMessage(
            "SUPERMARKET RESCUE COMPLETE! 🛒",
            "You rescued 5 eligible food products. Evening is arriving. Take all 10 food portions to the community kitchen!"
        );
    } else {
        supermarketMission();
    }
}

// ------------------------------------------
// MISSION 3 - COMMUNITY KITCHEN
// ------------------------------------------

function kitchenMission() {
    if (mission !== 2) {
        showMessage("COMMUNITY KITCHEN", "Complete the earlier rescue missions first.");
        return;
    }

    showPanel(
        "👨‍🍳 COMMUNITY KITCHEN",
        `
        <p>Chef: Wonderful! You have collected ${inventory} food portions.</p>
        <p>Let's prepare 10 nutritious meals for donation.</p>
        <h3>🥘 Meals prepared: ${meals}/10</h3>
        `,
        [
            {
                label: "Prepare 10 Meals 🍛",
                action: prepareMeals
            }
        ]
    );
}

function prepareMeals() {
    if (inventory < 10) {
        showMessage("NOT ENOUGH FOOD", "Collect 10 eligible food portions first.");
        return;
    }

    inventory -= 10;
    meals += 10;
    score += 100;

    updateDisplay();
    updateProgress(meals + " / 10");

    mission = 3;
    gameMinutes = 21 * 60;
    updateDayNight();
    showMission();

    closePanel();

    showMessage(
        "10 MEALS PREPARED! 🍱",
        "The chef has packed 10 fresh meals. Night has arrived. Deliver them to the donation centre!"
    );
}

// ------------------------------------------
// MISSION 4 - DONATION CENTRE
// ------------------------------------------

function shelterMission() {
    if (mission !== 3) {
        showMessage("DONATION CENTRE", "Your meals will be delivered here after preparation.");
        return;
    }

    showPanel(
        "🏠 COMMUNITY SHELTER",
        `
        <p>👩‍⚕️ Volunteer: We are happy to receive your food!</p>
        <p>Meals ready for delivery: ${meals}</p>
        <p>Help families and people staying in our shelter.</p>
        `,
        [
            {
                label: "Deliver 10 Meals ❤️",
                action: deliverShelterMeals
            }
        ]
    );
}

function deliverShelterMeals() {
    if (meals < 10) return;

    meals -= 10;
    delivered += 10;
    score += 200;

    updateDisplay();

    mission = 4;

    $("floodCamp").style.display = "block";
    $("vehicle").style.display = "block";

    $("weather").classList.add("rain");

    gameMinutes = 23 * 60;
    updateDayNight();
    showMission();

    closePanel();

    showMessage(
        "10 MEALS DELIVERED! ❤️",
        "The shelter families received their meals. But an emergency has started! Heavy flooding has affected nearby communities."
    );
}

// ------------------------------------------
// MISSION 5 - FLOOD EMERGENCY
// ------------------------------------------

let emergencyMeals = 10;

function floodMission() {
    if (mission !== 4) {
        showMessage("FLOOD RELIEF CAMP", "Complete the earlier missions first.");
        return;
    }

    showPanel(
        "🌧️ FLOOD EMERGENCY",
        `
        <p>Emergency Alert!</p>
        <p>Flooding has affected nearby families.</p>
        <p>Volunteers need urgent food supplies.</p>
        <h3>Emergency meal boxes: ${emergencyMeals}/10</h3>
        `,
        [
            {
                label: "Deliver Emergency Meals 🚚",
                action: deliverEmergencyMeals
            }
        ]
    );
}

function deliverEmergencyMeals() {
    if (emergencyMeals !== 10) return;

    delivered += emergencyMeals;
    score += 300;

    emergencyMeals = 0;

    updateDisplay();
    updateProgress("10 / 10");

    closePanel();

    finishGame();
}

// ------------------------------------------
// MESSAGES
// ------------------------------------------

function showMessage(title, text) {
    const box = $("gameMessage");

    box.hidden = false;

    box.innerHTML = `
        <h2>${title}</h2>
        <p style="margin:15px 0;line-height:1.6">${text}</p>
        <button id="messageContinue">CONTINUE ▶</button>
    `;

    $("messageContinue").addEventListener("click", () => {
        box.hidden = true;
    });
}

// ------------------------------------------
// MAP
// ------------------------------------------

$("mapBtn").addEventListener("click", () => {
    showPanel(
        "🗺️ RESCUE MAP",
        `
        🏨 Restaurant<br>
        🏪 Supermarket<br>
        👨‍🍳 Community Kitchen<br>
        🏠 Donation Centre<br>
        ⛺ Flood Relief Camp<br>
        <br>
        Follow your current mission to choose your destination.
        `,
        [
            {
                label: "Close Map",
                action: closePanel
            }
        ]
    );
});

// ------------------------------------------
// INVENTORY
// ------------------------------------------

$("inventoryBtn").addEventListener("click", () => {
    showPanel(
        "🎒 FOOD INVENTORY",
        `
        <p>🍎 Rescued food portions: ${inventory}</p>
        <p>🍱 Prepared meals: ${meals}</p>
        <p>❤️ Total meals delivered: ${delivered}</p>
        <p>⭐ Rescue score: ${score}</p>
        `,
        [
            {
                label: "Close Inventory",
                action: closePanel
            }
        ]
    );
});

// ------------------------------------------
// PAUSE AND RESUME
// ------------------------------------------

$("pauseBtn").addEventListener("click", () => {
    if (!running) return;

    paused = !paused;

    $("pauseBtn").textContent = paused ? "▶" : "⏸";
});

// ------------------------------------------
// GAME COMPLETION
// ------------------------------------------

function finishGame() {
    running = false;

    clearInterval(clockTimer);
    clearInterval(expiryTimer);

    gameScreen.hidden = true;
    winScreen.hidden = false;

    $("finalScore").textContent = "Your rescue score: " + score;
    $("mealsDelivered").textContent =
        "Meals delivered: " + delivered;

    $("missionTitle").textContent = "ALL MISSIONS COMPLETED";
}

$("playAgainBtn").addEventListener("click", () => {
    location.reload();
});

// ------------------------------------------
// END OF GAME
// ==========================================
