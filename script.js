let playerPosition = 0;
const finalTile = 19;

let pendingTask = false;
let currentTaskText = "";
let currentTaskPassword = "";

let totalTime = 600; // 10分鐘 = 600秒
let timer = null;

const board = document.getElementById("board");
const rollButton = document.getElementById("rollButton");
const resetButton = document.getElementById("resetButton");
const message = document.getElementById("message");
const diceResult = document.getElementById("diceResult");
const positionText = document.getElementById("positionText");
const taskStatus = document.getElementById("taskStatus");
const timerText = document.getElementById("timerText");

const taskModal = document.getElementById("taskModal");
const taskText = document.getElementById("taskText");
const taskPasswordInput = document.getElementById("taskPasswordInput");
const taskErrorText = document.getElementById("taskErrorText");
const verifyTaskButton = document.getElementById("verifyTaskButton");
const closeModalButton = document.getElementById("closeModalButton");

const tileNames = [
  "起點",
  "搥背任務",
  "地板濕滑",
  "遊戲誘惑",
  "靈感爆發",
  "女友大發慈悲",
  "換水管任務",
  "去頂樓任務",
  "心情好獎勵",
  "今天天氣真好",
  "拍醜照任務",
  "小陷阱",
  "誇女友任務",
  "展現愛",
  "倒水任務",
  "做壞事",
  "猜角色任務",
  "希望加速",
  "感謝女友任務",
  "終點"
];

const tileEffects = [
  "普通格",
  "輸入密碼",
  "後退1格",
  "後退2格",
  "前進2格",
  "前進2格",
  "輸入密碼",
  "輸入密碼",
  "前進3格",
  "普通格",
  "輸入密碼",
  "後退1格",
  "輸入密碼",
  "前進1格",
  "輸入密碼",
  "回到起點",
  "輸入密碼",
  "前進1格",
  "輸入密碼",
  "剛好到達才贏"
];

const tileTypes = [
  "start",
  "task",
  "trap",
  "trap",
  "reward",
  "reward",
  "task",
  "task",
  "reward",
  "normal",
  "task",
  "trap",
  "task",
  "reward",
  "task",
  "gotoStart",
  "task",
  "reward",
  "task",
  "goal"
];

const taskData = {
  1: { text: "任務：幫女友搥背", password: "5679" },
  6: { text: "任務：馬上去換水管", password: "5679" },
  7: { text: "任務：到頂樓呼吸新鮮空氣", password: "5679" },
  10: { text: "任務：拍一張醜照", password: "5679" },
  12: { text: "任務：去誇獎女友", password: "5679" },
  14: { text: "任務：去幫女友倒水", password: "5679" },
  16: { text: "任務：猜中女友演的角色", password: "5679" },
  18: { text: "任務：說出近期最感謝女友的3件事", password: "5679" }
};

// 起點右下角，沿底邊往左走的封閉矩形
const tilePositions = [
  { col: 7, row: 5 }, // 0 起點
  { col: 6, row: 5 }, // 1
  { col: 5, row: 5 }, // 2
  { col: 4, row: 5 }, // 3
  { col: 3, row: 5 }, // 4
  { col: 2, row: 5 }, // 5
  { col: 1, row: 5 }, // 6
  { col: 1, row: 4 }, // 7
  { col: 1, row: 3 }, // 8
  { col: 1, row: 2 }, // 9
  { col: 1, row: 1 }, // 10
  { col: 2, row: 1 }, // 11
  { col: 3, row: 1 }, // 12
  { col: 4, row: 1 }, // 13
  { col: 5, row: 1 }, // 14
  { col: 6, row: 1 }, // 15
  { col: 7, row: 1 }, // 16
  { col: 7, row: 2 }, // 17
  { col: 7, row: 3 }, // 18
  { col: 7, row: 4 }  // 19 終點
];

function createBoard() {
  board.innerHTML = "";

  for (let row = 1; row <= 5; row++) {
    for (let col = 1; col <= 7; col++) {
      const emptyTile = document.createElement("div");
      emptyTile.className = "empty-tile";
      emptyTile.style.gridColumn = col;
      emptyTile.style.gridRow = row;
      board.appendChild(emptyTile);
    }
  }

  for (let i = 0; i <= finalTile; i++) {
    const tile = document.createElement("div");
    tile.id = "tile-" + i;
    tile.className = "tile " + tileTypes[i];
    tile.style.gridColumn = tilePositions[i].col;
    tile.style.gridRow = tilePositions[i].row;

    tile.innerHTML = `
      <div class="tile-number">${i}</div>
      <div class="tile-name">${tileNames[i]}</div>
      <div class="tile-effect">${tileEffects[i]}</div>
    `;

    if (i === 0) {
      tile.innerHTML += '<span class="player">😀</span>';
    }

    board.appendChild(tile);
  }
}

function startTimer() {
  clearInterval(timer);

  timer = setInterval(function () {
    totalTime--;

    const minutes = Math.floor(totalTime / 60);
    const seconds = totalTime % 60;

    timerText.textContent =
      String(minutes).padStart(2, "0") +
      ":" +
      String(seconds).padStart(2, "0");

    if (totalTime <= 0) {
      clearInterval(timer);
      timer = null;
      alert("時間到！重新開始！");
      resetGame();
    }
  }, 1000);
}

rollButton.addEventListener("click", function () {
  if (pendingTask) {
    message.textContent = "你還有任務沒完成，不能擲骰。";
    openTaskModal(currentTaskText);
    return;
  }

  if (!timer) {
    startTimer();
  }

  const dice = Math.floor(Math.random() * 6) + 1;
  diceResult.textContent = dice;
  movePlayer(dice);
});

resetButton.addEventListener("click", resetGame);

closeModalButton.addEventListener("click", function () {
  taskModal.classList.add("hidden");
});

verifyTaskButton.addEventListener("click", function () {
  const inputPassword = taskPasswordInput.value.trim();

  if (inputPassword === currentTaskPassword) {
    pendingTask = false;
    currentTaskText = "";
    currentTaskPassword = "";
    taskStatus.textContent = "已完成";
    taskErrorText.textContent = "";
    taskPasswordInput.value = "";
    rollButton.disabled = false;
    taskModal.classList.add("hidden");
    message.textContent = "任務完成，可以繼續！";
  } else {
    taskErrorText.textContent = "密碼錯誤";
    message.textContent = "任務驗證失敗";
  }
});

function movePlayer(steps) {
  removePlayer();

  let target = playerPosition + steps;

  if (target === finalTile) {
    playerPosition = finalTile;
    drawPlayer();
    updatePositionText();
    message.textContent = "恭喜進房間 🎉";
    rollButton.disabled = true;
    clearInterval(timer);
    timer = null;
    return;
  }

  if (target > finalTile) {
    playerPosition = target - finalTile;
  } else {
    playerPosition = target;
  }

  resolveTileChain();

  drawPlayer();
  updatePositionText();
}

function resolveTileChain() {
  let keepResolving = true;

  while (keepResolving) {
    keepResolving = false;
    const type = tileTypes[playerPosition];

    if (type === "trap") {
      keepResolving = handleTrapTile();
    } else if (type === "reward") {
      keepResolving = handleRewardTile();
    } else if (type === "task") {
      handleTaskTile();
    } else if (type === "gotoStart") {
      playerPosition = 0;
      message.textContent = "你踩到「做壞事」，直接回到起點 😭";
      taskStatus.textContent = pendingTask ? "未完成" : "無";
      keepResolving = true;
    } else if (type === "goal") {
      message.textContent = "恭喜進房間 🎉";
      rollButton.disabled = true;
      clearInterval(timer);
      timer = null;
      taskStatus.textContent = pendingTask ? "未完成" : "無";
    } else {
      message.textContent = "安全通過 👍";
      taskStatus.textContent = pendingTask ? "未完成" : "無";
    }
  }
}

function handleTrapTile() {
  if (playerPosition === 2) {
    playerPosition -= 1;
    if (playerPosition < 0) playerPosition = 0;
    message.textContent = "你踩到「地板濕滑」，後退 1 格。";
  } else if (playerPosition === 3) {
    playerPosition -= 2;
    if (playerPosition < 0) playerPosition = 0;
    message.textContent = "你踩到「遊戲誘惑」，後退 2 格。";
  } else if (playerPosition === 11) {
    playerPosition -= 1;
    if (playerPosition < 0) playerPosition = 0;
    message.textContent = "你踩到「小陷阱」，後退 1 格。";
  } else {
    message.textContent = "踩到陷阱 😈";
  }

  taskStatus.textContent = pendingTask ? "未完成" : "無";
  return true;
}

function handleRewardTile() {
  let step = 0;
  let rewardText = "加速前進 🚀";

  if (playerPosition === 4) {
    step = 2;
    rewardText = "你踩到「靈感爆發」，前進 2 格！";
  } else if (playerPosition === 5) {
    step = 2;
    rewardText = "你踩到「女友大發慈悲」，前進 2 格！";
  } else if (playerPosition === 8) {
    step = 3;
    rewardText = "你踩到「心情好獎勵」，前進 3 格！";
  } else if (playerPosition === 13) {
    step = 1;
    rewardText = "你踩到「展現愛」，前進 1 格！";
  } else if (playerPosition === 17) {
    step = 1;
    rewardText = "你踩到「希望加速」，前進 1 格！";
  }

  playerPosition += step;

  if (playerPosition === finalTile) {
    message.textContent = "恭喜進房間 🎉";
    rollButton.disabled = true;
    clearInterval(timer);
    timer = null;
    taskStatus.textContent = pendingTask ? "未完成" : "無";
    return false;
  }

  if (playerPosition > finalTile) {
    playerPosition = playerPosition - finalTile;
    message.textContent = rewardText + " 超過終點後從起點繼續。";
  } else {
    message.textContent = rewardText;
  }

  taskStatus.textContent = pendingTask ? "未完成" : "無";
  return true;
}

function handleTaskTile() {
  pendingTask = true;

  const task = taskData[playerPosition];
  currentTaskText = task.text;
  currentTaskPassword = task.password;

  taskStatus.textContent = "未完成";
  rollButton.disabled = true;
  openTaskModal(currentTaskText);
  message.textContent = "任務觸發，請先完成任務。";
}

function openTaskModal(text) {
  taskText.textContent = text;
  taskPasswordInput.value = "";
  taskErrorText.textContent = "";
  taskModal.classList.remove("hidden");
}

function removePlayer() {
  for (let i = 0; i <= finalTile; i++) {
    const tile = document.getElementById("tile-" + i);
    tile.innerHTML = `
      <div class="tile-number">${i}</div>
      <div class="tile-name">${tileNames[i]}</div>
      <div class="tile-effect">${tileEffects[i]}</div>
    `;
  }
}

function drawPlayer() {
  const tile = document.getElementById("tile-" + playerPosition);
  tile.innerHTML += '<span class="player">😀</span>';
}

function updatePositionText() {
  positionText.textContent = tileNames[playerPosition];
}

function resetGame() {
  playerPosition = 0;
  pendingTask = false;
  currentTaskText = "";
  currentTaskPassword = "";

  clearInterval(timer);
  timer = null;
  totalTime = 600;
  timerText.textContent = "10:00";

  createBoard();

  diceResult.textContent = "-";
  positionText.textContent = "起點";
  taskStatus.textContent = "無";
  message.textContent = "重新開始";
  taskPasswordInput.value = "";
  taskErrorText.textContent = "";
  rollButton.disabled = false;
  taskModal.classList.add("hidden");
}

createBoard();
positionText.textContent = "起點";
taskStatus.textContent = "無";
timerText.textContent = "10:00";