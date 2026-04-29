const params = new URLSearchParams(window.location.search);
let gameMode = params.get("mode") || "2p"; 
let difficulty = params.get("difficulty") || "easy";

//For Sounds
const clickSound = document.getElementById("clickSound");
const winSound = document.getElementById("winSound");
const drawSound = document.getElementById("drawSound");

// DOM ELEMENTS
const boardElement = document.getElementById("board");
const turnText = document.getElementById("turnText");
const popup = document.getElementById("popup");
const resultText = document.getElementById("resultText");

const xScoreEl = document.getElementById("xScore");
const oScoreEl = document.getElementById("oScore");
const drawScoreEl = document.getElementById("drawScore");

// GAME STATE
let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;


// SCORES
// Load scores from localStorage
let scores = JSON.parse(localStorage.getItem("scores")) || {
  X: 0,
  O: 0,
  draw: 0
};

function updateScore() {
  // We add 'if' checks to make sure the labels exist on the screen
  if (xScoreEl) xScoreEl.innerText = scores.X;
  if (oScoreEl) oScoreEl.innerText = scores.O;
  if (drawScoreEl) drawScoreEl.innerText = scores.draw;

  // This saves the data to the browser's memory
  localStorage.setItem("scores", JSON.stringify(scores));
}

// WINNING PATTERNS
const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// --- GET GAME MODE FROM URL ---
window.onload = () => {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");

  if (mode === "ai") gameMode = "ai";
  else gameMode = "2p";

  restartGame();
};

// --- BOARD CREATION ---
function createBoard() {
  boardElement.innerHTML = "";

  board.forEach((cell, index) => {
    const div = document.createElement("div");
    div.classList.add("cell");
    div.innerText = cell;

    div.addEventListener("click", () => handleClick(index));
    boardElement.appendChild(div);
  });
}

// --- PLAYER MOVE ---
function handleClick(index) {
  if (!gameActive || board[index] !== "") return;

  board[index] = currentPlayer;

//CLICK SOUND HERE
try {
    if (clickSound) {
      clickSound.currentTime = 0;
      let playPromise = clickSound.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => console.log("Audio blocked, but game continues."));
      }
    }
  } catch (error) {
    console.log("Sound error caught.");
  }

  createBoard();
  checkWinner();

  if (!gameActive) return;

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  if (turnText) turnText.innerText = `Player ${currentPlayer}'s Turn`;

  if (gameMode === "ai" && currentPlayer === "O") {
    setTimeout(computerMove, 500);
  }
}

function computerMove() {

  if (difficulty === "easy") {
    // RANDOM AI
    let empty = board.map((v,i)=> v===""?i:null).filter(v=>v!==null);
    let random = empty[Math.floor(Math.random()*empty.length)];
    handleClick(random);
    return;
  }

  // HARD AI (your improved logic)

  let move = findBestMove("O");
  if (move !== null) {
    handleClick(move);
    return;
  }

  move = findBestMove("X");
  if (move !== null) {
    handleClick(move);
    return;
  }

  if (board[4] === "") {
    handleClick(4);
    return;
  }

  const corners = [0, 2, 6, 8];
  for (let i of corners) {
    if (board[i] === "") {
      handleClick(i);
      return;
    }
  }

  let empty = board.map((v,i)=> v===""?i:null).filter(v=>v!==null);
  let random = empty[Math.floor(Math.random()*empty.length)];
  handleClick(random);
}

function findBestMove(player) {
  for (let pattern of winPatterns) {
    let [a,b,c] = pattern;

    let values = [board[a], board[b], board[c]];

    if (values.filter(v => v === player).length === 2 &&
        values.includes("")) {

      if (board[a] === "") return a;
      if (board[b] === "") return b;
      if (board[c] === "") return c;
    }
  }
  return null;
}

// --- WIN CHECK ---
function checkWinner() {
  for (let pattern of winPatterns) {
    let [a, b, c] = pattern;

    if (board[a] && board[a] === board[b] && board[a] === board[c]) {

      // SAFE WIN SOUND
      try {
        if (winSound) {
          winSound.currentTime = 0;
          winSound.play().catch(e => console.log("Win audio blocked"));
        }
      } catch (error) {}

      const cells = document.querySelectorAll(".cell");
      if(cells.length > 0) {
        cells[a].classList.add("winner");
        cells[b].classList.add("winner");
        cells[c].classList.add("winner");
      }

      scores[board[a]]++;
      updateScore();

      showResult(`${board[a]} Wins!`);
      gameActive = false;
      return;
    }
  }

  // Draw check
  if (!board.includes("")) {
    // SAFE DRAW SOUND
    try {
      if (drawSound) {
        drawSound.currentTime = 0;
        drawSound.play().catch(e => console.log("Draw audio blocked"));
      }
    } catch (error) {}

    scores.draw++;
    updateScore();
    showResult("Draw!");
    gameActive = false;
  }
}

// --- RESULT POPUP ---
function showResult(msg) {
  resultText.innerText = msg;
  popup.classList.remove("hidden");
}

// --- RESTART GAME ---
function restartGame() {
  board = ["","","","","","","","",""];
  currentPlayer = "X";
  gameActive = true;

  popup.classList.add("hidden");
  turnText.innerText = "Player X's Turn";

  createBoard();
}

// --- RESET SCORE ---
function resetScores() {
  scores = { X: 0, O: 0, draw: 0 };
  localStorage.removeItem("scores");
  updateScore();
}




