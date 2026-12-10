
const TOTAL_NUMBERS = 75;
const CALL_INTERVAL = 6000;

let numbers = [];
let calledNumbers = [];
let timer = null;
let running = false;

const currentNumber = document.getElementById("currentNumber");
const currentLabel = document.getElementById("currentLabel");
const statusText = document.getElementById("status");
const board = document.getElementById("board");
const historyBox = document.getElementById("history");
const countText = document.getElementById("count");

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const resumeBtn = document.getElementById("resumeBtn");
const newGameBtn = document.getElementById("newGameBtn");
const testVoiceBtn = document.getElementById("testVoiceBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");

function getLetter(number) {
  if (number <= 15) return "B";
  if (number <= 30) return "I";
  if (number <= 45) return "N";
  if (number <= 60) return "G";
  return "O";
}

function shuffleNumbers() {
  numbers = Array.from(
    { length: TOTAL_NUMBERS },
    (_, index) => index + 1
  );

  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
}

function createBoard() {
  board.innerHTML = "";

  const columns = [
    { letter: "B", start: 1, end: 15 },
    { letter: "I", start: 16, end: 30 },
    { letter: "N", start: 31, end: 45 },
    { letter: "G", start: 46, end: 60 },
    { letter: "O", start: 61, end: 75 }
  ];

  columns.forEach(column => {
    const columnBox = document.createElement("div");
    columnBox.className = "bingo-column";

    const heading = document.createElement("div");
    heading.className = "column-title";
    heading.textContent = column.letter;

    columnBox.appendChild(heading);

    for (let number = column.start; number <= column.end; number++) {
      const cell = document.createElement("div");
      cell.className = "number";
      cell.id = `number-${number}`;
      cell.textContent = number;
      columnBox.appendChild(cell);
    }

    board.appendChild(columnBox);
  });
}


function toOromoNumber(number) {
  const numbers = {
    1: "Tokko",
    2: "La'ma",
    3: "Sedii",
    4: "Afure",
    5: "Shen",
    6: "Ja'a",
    7: "Torba",
    8: "Saddeet",
    9: "Sagal",
    10: "Kudhan",
    11: "Kudha tokko",
    12: "Kudha lama",
    13: "Kudha sadii",
    14: "Kudha afur",
    15: "Kudha shan",
    16: "Kudha ja",
    17: "Kudha torba",
    18: "Kudha saddeet",
    19: "Kudha sagal",
    20: "Digdamii",
    30: "Soddoma",
    40: "Afurtama",
    50: "Shantama",
    60: "Jatema",
    70: "Torbaatama"
  };


  if (numbers[number]) return numbers[number];

  const tens = Math.floor(number / 10) * 10;
  const units = number % 10;

  return numbers[tens] + " " + numbers[units].toLowerCase();
}


function speakNumber(number) {
  if (number === 12) {
    const audio = new Audio("audio/B-12.mp3");
    audio.play().catch(error => {
      console.log("Audio playback failed:", error);
    });
    return;
  }

  const letters = {
    B: "B",
    I: "I",
    N: "N",
    G: "G",
    O: "O"
  };

  const letter = getLetter(number);
  const speech = new SpeechSynthesisUtterance(
    letters[letter] + " " + toOromoNumber(number)
  );

  speech.lang = "om-ET";
  speech.rate = 0.90;
  speech.pitch = 1;

  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
}



function updateBoard(number) {
  const cell = document.getElementById(`number-${number}`);

  if (cell) {
    cell.classList.add("called", "latest");
  }

  calledNumbers.forEach(n => {
    const oldCell = document.getElementById(`number-${n}`);
    if (oldCell && n !== number) {
      oldCell.classList.remove("latest");
    }
  });

  countText.textContent =
    `${calledNumbers.length} / 75 CALLED`;

  historyBox.innerHTML = "";

  calledNumbers.slice().reverse().forEach(n => {
    const item = document.createElement("span");
    item.textContent = `${getLetter(n)}-${n}`;
    historyBox.appendChild(item);
  });
}

function callNextNumber() {
  if (numbers.length === 0) {
    finishGame();
    return;
  }

  const number = numbers.pop();

  calledNumbers.push(number);

  currentNumber.textContent = number;
  currentLabel.textContent = `${getLetter(number)} - ${number}`;
  statusText.textContent =
    `Number ${calledNumbers.length} of 75 called`;

  updateBoard(number);
  speakNumber(number);

  if (numbers.length === 0) {
    finishGame();
  }
}


function startGame() {
  if (running || numbers.length === 0) return;

  running = true;

  startBtn.disabled = true;
  stopBtn.disabled = false;
  resumeBtn.disabled = true;

  statusText.textContent = "Game running...";

  callNextNumber();

  if (running && numbers.length > 0) {
    timer = setInterval(callNextNumber, CALL_INTERVAL);
  }
}

function stopGame() {
  if (!running) return;

  clearInterval(timer);
  timer = null;
  running = false;

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }

  startBtn.disabled = true;
  stopBtn.disabled = true;
  resumeBtn.disabled = numbers.length > 0;

  statusText.textContent = "Game paused.";
}

function resumeGame() {
  if (running || numbers.length === 0) return;

  running = true;

  startBtn.disabled = true;
  stopBtn.disabled = false;
  resumeBtn.disabled = true;

  statusText.textContent = "Game resumed...";

  timer = setInterval(callNextNumber, CALL_INTERVAL);
}


function finishGame() {
  clearInterval(timer);
  timer = null;
  running = false;

  startBtn.disabled = true;
  stopBtn.disabled = true;
  resumeBtn.disabled = true;

  statusText.textContent = "All 75 numbers have been called!";
  currentLabel.textContent = "BINGO GAME COMPLETE!";
}

function newGame() {
  clearInterval(timer);
  timer = null;
  running = false;

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  shuffleNumbers();
  calledNumbers = [];

  currentNumber.textContent = "--";
  currentLabel.textContent = "Ready to play?";
  statusText.textContent = "Press START to begin your game.";

  startBtn.disabled = false;
  stopBtn.disabled = true;
  resumeBtn.disabled = true;

  countText.textContent = "0 / 75 CALLED";
  historyBox.textContent = "No numbers called yet.";

  createBoard();
}

startBtn.addEventListener("click", startGame);
stopBtn.addEventListener("click", stopGame);
resumeBtn.addEventListener("click", resumeGame);
newGameBtn.addEventListener("click", newGame);

testVoiceBtn.addEventListener("click", () => {
  speakNumber(12);
});

fullscreenBtn.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    statusText.textContent = "Fullscreen is not available.";
  }
});

newGame();
