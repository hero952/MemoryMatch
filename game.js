const board = document.querySelector("#gameBoard");
const movesEl = document.querySelector("#moves");
const timerEl = document.querySelector("#timer");
const remainingEl = document.querySelector("#remaining");
const restartButton = document.querySelector("#restartButton");
const messageOverlay = document.querySelector("#messageOverlay");
const messageTitle = document.querySelector("#messageTitle");
const messageText = document.querySelector("#messageText");
const messageButton = document.querySelector("#messageButton");

const CARD_EMOJIS = ["🐶", "🐱", "🦊", "🐰", "🐼", "🦁", "🐯", "🐵"];

const state = {
  cards: [],
  firstCard: null,
  secondCard: null,
  matchedPairs: 0,
  moves: 0,
  seconds: 0,
  timerId: null,
  busy: false,
  started: false,
};

function createCardData() {
  const pairData = CARD_EMOJIS.flatMap((icon) => [icon, icon]);
  return pairData.sort(() => Math.random() - 0.5);
}

function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${secs}`;
}

function updateDisplay() {
  movesEl.textContent = state.moves;
  timerEl.textContent = formatTime(state.seconds);
  remainingEl.textContent = CARD_EMOJIS.length - state.matchedPairs;
}

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

function startTimer() {
  if (state.timerId) return;
  state.timerId = setInterval(() => {
    state.seconds += 1;
    timerEl.textContent = formatTime(state.seconds);
  }, 1000);
}

function resetBoard() {
  state.cards = createCardData();
  state.firstCard = null;
  state.secondCard = null;
  state.matchedPairs = 0;
  state.moves = 0;
  state.seconds = 0;
  state.busy = false;
  state.started = false;
  stopTimer();
  board.innerHTML = "";
  createBoard();
  updateDisplay();
  messageOverlay.classList.add("hidden");
}

function createBoard() {
  state.cards.forEach((icon, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.dataset.index = String(index);
    card.dataset.icon = icon;
    card.innerHTML = `
      <span class="card-face card-front"></span>
      <span class="card-face card-back"><span>${icon}</span></span>
    `;
    card.addEventListener("click", () => handleCardClick(card));
    board.appendChild(card);
  });
}

function showMessage(title, text) {
  messageTitle.textContent = title;
  messageText.textContent = text;
  messageOverlay.classList.remove("hidden");
}

function revealCard(card) {
  card.classList.add("flipped");
}

function hideCard(card) {
  card.classList.remove("flipped");
}

function handleCardClick(card) {
  if (state.busy) return;
  if (card.classList.contains("flipped")) return;
  if (!state.started) {
    state.started = true;
    startTimer();
  }

  revealCard(card);

  if (!state.firstCard) {
    state.firstCard = card;
    return;
  }

  if (state.firstCard === card) return;

  state.secondCard = card;
  state.moves += 1;
  updateDisplay();

  checkCards();
}

function checkCards() {
  const firstIcon = state.firstCard.dataset.icon;
  const secondIcon = state.secondCard.dataset.icon;

  if (firstIcon === secondIcon) {
    state.matchedPairs += 1;
    state.firstCard.disabled = true;
    state.secondCard.disabled = true;
    state.firstCard = null;
    state.secondCard = null;

    if (state.matchedPairs === CARD_EMOJIS.length) {
      stopTimer();
      showMessage("完成得好！", `你用了 ${state.moves} 步，耗时 ${formatTime(state.seconds)}。`);
    }
    return;
  }

  state.busy = true;
  setTimeout(() => {
    hideCard(state.firstCard);
    hideCard(state.secondCard);
    state.firstCard = null;
    state.secondCard = null;
    state.busy = false;
  }, 900);
}

restartButton.addEventListener("click", resetBoard);
messageButton.addEventListener("click", resetBoard);

window.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && messageOverlay.classList.contains("hidden")) {
    resetBoard();
  }
});

resetBoard();
