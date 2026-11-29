
const levels = [
  {
    title: "🍕 Restaurant Rescue",
    description: "Help Chef Coco rescue suitable restaurant food!",
    foods: [
      {
        emoji: "🍎",
        name: "Fresh Apple",
        description: "Fresh, clean and properly stored.",
        action: "donate",
        reason: "Great choice! This apple is suitable for donation."
      },
      {
        emoji: "🍚",
        name: "Cooked Rice",
        description: "Left out at room temperature for too long.",
        action: "reject",
        reason: "Correct! Cooked rice may become unsafe if left out too long."
      },
      {
        emoji: "🥕",
        name: "Fresh Carrot",
        description: "Clean and properly stored.",
        action: "donate",
        reason: "Wonderful! Fresh vegetables can be donated."
      },
      {
        emoji: "🥛",
        name: "Spoiled Milk",
        description: "Milk is past its use-by date.",
        action: "reject",
        reason: "Well done! Food past its use-by date must not be donated."
      }
    ]
  },
  {
    title: "🛒 Supermarket Rescue",
    description: "Help Milo find suitable supermarket food!",
    foods: [
      {
        emoji: "🍌",
        name: "Fresh Bananas",
        description: "Ripe, clean and safe to eat.",
        action: "donate",
        reason: "Amazing! These bananas are suitable for donation."
      },
      {
        emoji: "🥫",
        name: "Damaged Can",
        description: "The can is swollen and leaking.",
        action: "reject",
        reason: "Correct! Never donate swollen or leaking cans."
      },
      {
        emoji: "🍞",
        name: "Fresh Bread",
        description: "Fresh bread in intact packaging.",
        action: "donate",
        reason: "Super! Properly stored bread can be donated."
      },
      {
        emoji: "🥬",
        name: "Spoiled Vegetables",
        description: "Vegetables show signs of spoilage.",
        action: "reject",
        reason: "Correct! Spoiled food is not suitable for donation."
      }
    ]
  },
  {
    title: "🚚 Delivery Challenge",
    description: "Help deliver suitable food to the community!",
    foods: [
      {
        emoji: "🍱",
        name: "Safe Meal Pack",
        description: "Prepared and stored safely for delivery.",
        action: "donate",
        reason: "Excellent! This meal is ready for safe distribution."
      },
      {
        emoji: "🍗",
        name: "Unsafe Chicken",
        description: "Chicken was stored at an unsafe temperature.",
        action: "reject",
        reason: "Good decision! Unsafe temperature control can make food dangerous."
      },
      {
        emoji: "🍊",
        name: "Fresh Oranges",
        description: "Clean and properly stored.",
        action: "donate",
        reason: "Fantastic! Fresh fruit is a good donation choice."
      },
      {
        emoji: "🥛",
        name: "Leaking Milk Pack",
        description: "The package is leaking.",
        action: "reject",
        reason: "Correct! Damaged packaging can make food unsafe."
      }
    ]
  },
  {
    title: "🏡 Emergency Food Rescue",
    description: "Make responsible choices during an emergency!",
    foods: [
      {
        emoji: "🍲",
        name: "Safe Food Pack",
        description: "Sealed, in-date and properly stored.",
        action: "donate",
        reason: "Heroic! This food is suitable for distribution."
      },
      {
        emoji: "🥪",
        name: "Contaminated Sandwich",
        description: "The sandwich was exposed to contamination.",
        action: "reject",
        reason: "Great decision! Contaminated food must never be distributed."
      },
      {
        emoji: "🍐",
        name: "Fresh Pears",
        description: "Clean and in good condition.",
        action: "donate",
        reason: "Wonderful! These pears can help feed families."
      },
      {
        emoji: "🍰",
        name: "Unsafe Dessert",
        description: "Contains ingredients that were stored improperly.",
        action: "reject",
        reason: "Correct! Food with unsafe storage conditions must be rejected."
      }
    ]
  }
];

let currentLevel = 0;
let currentFood = 0;
let score = 0;
let rescued = 0;
let correctAnswers = 0;
let answered = false;

const $ = id => document.getElementById(id);

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  $(screenId).classList.add("active");
}

function updateStats() {
  $("score").textContent = score;
  $("levelNumber").textContent = currentLevel + 1;
}

function startGame() {
  currentLevel = 0;
  currentFood = 0;
  score = 0;
  rescued = 0;
  correctAnswers = 0;

  updateStats();
  loadLevel();
}

function loadLevel() {
  currentFood = 0;
  showScreen("game");

  const level = levels[currentLevel];

  $("missionTitle").textContent = level.title;
  $("missionDescription").textContent = level.description;

  loadFood();
}

function loadFood() {
  const level = levels[currentLevel];
  const food = level.foods[currentFood];

  answered = false;

  $("foodEmoji").textContent = food.emoji;
  $("foodName").textContent = food.name;
  $("foodDescription").textContent = food.description;
  $("foodCounter").textContent =
    `Food ${currentFood + 1} of ${level.foods.length}`;

  $("progressText").textContent =
    `${currentFood}/${level.foods.length}`;

  $("progressBar").style.width =
    `${(currentFood / level.foods.length) * 100}%`;

  $("feedback").textContent =
    "Choose the correct action to earn stars!";

  $("nextButton").classList.add("hidden");

  document.querySelectorAll(".choice").forEach(button => {
    button.disabled = false;
    button.style.opacity = "1";
  });

  updateStats();
}

function chooseFood(choice) {
  if (answered) return;

  answered = true;

  const food = levels[currentLevel].foods[currentFood];
  const correct = choice === food.action;

  if (correct) {
    score += 20;
    correctAnswers++;

    if (food.action === "donate") {
      rescued++;
    }

    $("feedback").textContent =
      "🌟 " + food.reason + " +20 points!";
    $("feedback").style.color = "#168c51";

  } else {
    score = Math.max(0, score - 5);

    $("feedback").textContent =
      "💡 Not quite! " + food.reason + " Try to remember this!";
    $("feedback").style.color = "#bd5151";
  }

  document.querySelectorAll(".choice").forEach(button => {
    button.disabled = true;
    button.style.opacity = "0.65";
  });

  $("progressText").textContent =
    `${currentFood + 1}/${levels[currentLevel].foods.length}`;

  $("progressBar").style.width =
    `${((currentFood + 1) / levels[currentLevel].foods.length) * 100}%`;

  $("nextButton").classList.remove("hidden");

  updateStats();
}

function nextFood() {
  currentFood++;

  if (currentFood < levels[currentLevel].foods.length) {
    loadFood();
  } else {
    showResults();
  }
}

function showResults() {
  showScreen("complete");

  const lastLevel = currentLevel === levels.length - 1;

  $("resultTitle").textContent = lastLevel
    ? "🏆 All Missions Completed!"
    : "🌟 Level Completed!";

  $("resultMessage").textContent = lastLevel
    ? "You are a true Food Rescue Champion!"
    : "Amazing work! Get ready for your next mission.";

  $("finalScore").textContent = score;
  $("rescuedCount").textContent = rescued;
  $("badgeCount").textContent =
    Math.floor(correctAnswers / 4);

  $("continueButton").textContent = lastLevel
    ? "PLAY AGAIN 🔄"
    : "NEXT LEVEL 🚀";

  updateStats();
}

function continueGame() {
  if (currentLevel === levels.length - 1) {
    restartGame();
    return;
  }

  currentLevel++;
  loadLevel();
}

function restartGame() {
  startGame();
}
