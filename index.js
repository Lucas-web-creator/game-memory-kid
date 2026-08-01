/* ==========================================================================
   BANCO DE BRINQUEDOS & ESTADO DO JOGO
   ========================================================================== */

const TOY_EMOJIS = [
  '🧸', '🚀', '🦖', '🚗', '🤖', '🧩', '🎨', '🪀',
  '🦄', '⚽', '👑', '🎲', '👾', '🥁', '🛹', '🎈'
];

const BOARD_SIZES = {
  easy: { pairs: 6, cols: 4 },
  medium: { pairs: 8, cols: 4 },
  hard: { pairs: 10, cols: 5 }
};

const gameState = {
  mode: 'solo', // 'solo', 'pvp', 'ai'
  firstCard: null,
  secondCard: null,
  lockBoard: false,
  moves: 0,
  matches: 0,
  totalPairs: 8,
  
  // Controle Multijogador / IA
  currentPlayer: 1, // 1 ou 2
  scores: { 1: 0, 2: 0 },
  aiMemory: [], // Memória do robô (armazena cartas vistas)
  
  // Timer
  timerInterval: null,
  secondsElapsed: 0,
  isTimerRunning: false
};

const DOM = {
  board: document.getElementById('game-board'),
  movesCount: document.getElementById('moves-count'),
  timer: document.getElementById('timer'),
  gameModeSelect: document.getElementById('game-mode'),
  difficultySelect: document.getElementById('difficulty'),
  restartBtn: document.getElementById('restart-btn'),
  modal: document.getElementById('victory-modal'),
  modalRestartBtn: document.getElementById('modal-restart-btn'),
  winnerTitle: document.getElementById('winner-title'),
  winnerMessage: document.getElementById('winner-message'),
  finalMoves: document.getElementById('final-moves'),
  finalTime: document.getElementById('final-time'),
  turnBanner: document.getElementById('turn-indicator'),
  currentPlayerName: document.getElementById('current-player-name'),
  p1Card: document.querySelector('.p1-card'),
  p2Card: document.querySelector('.p2-card'),
  p1Label: document.getElementById('p1-label'),
  p2Label: document.getElementById('p2-label'),
  p1Score: document.getElementById('p1-score'),
  p2Score: document.getElementById('p2-score')
};

document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  startNewGame();
});

function initEvents() {
  DOM.restartBtn.addEventListener('click', startNewGame);
  DOM.modalRestartBtn.addEventListener('click', () => {
    DOM.modal.classList.add('hidden');
    startNewGame();
  });

  DOM.gameModeSelect.addEventListener('change', (e) => {
    gameState.mode = e.target.value;
    startNewGame();
  });

  DOM.difficultySelect.addEventListener('change', startNewGame);
}

function startNewGame() {
  resetState();
  stopTimer();
  
  const size = BOARD_SIZES[DOM.difficultySelect.value];
  gameState.totalPairs = size.pairs;
  DOM.board.style.gridTemplateColumns = `repeat(${size.cols}, 1fr)`;

  configureHUDByMode();
  renderBoard(size.pairs);
}

function resetState() {
  gameState.firstCard = null;
  gameState.secondCard = null;
  gameState.lockBoard = false;
  gameState.moves = 0;
  gameState.matches = 0;
  gameState.currentPlayer = 1;
  gameState.scores = { 1: 0, 2: 0 };
  gameState.aiMemory = [];
  gameState.secondsElapsed = 0;
  gameState.isTimerRunning = false;
  DOM.timer.textContent = '00:00';
}

function configureHUDByMode() {
  DOM.p1Score.textContent = '0';
  DOM.p2Score.textContent = '0';
  DOM.movesCount.textContent = '0';

  if (gameState.mode === 'solo') {
    DOM.turnBanner.classList.add('hidden');
    DOM.p2Card.classList.add('hidden');
    DOM.p1Label.textContent = 'PONTOS';
  } else {
    DOM.p2Card.classList.remove('hidden');
    DOM.turnBanner.classList.remove('hidden');
    DOM.p1Label.textContent = 'JOGADOR 1';
    DOM.p2Label.textContent = gameState.mode === 'ai' ? 'ROBÔ 🤖' : 'JOGADOR 2';
    updateTurnUI();
  }
}

function renderBoard(pairCount) {
  DOM.board.innerHTML = '';
  const selectedToys = TOY_EMOJIS.slice(0, pairCount);
  const deck = shuffleArray([...selectedToys, ...selectedToys]);

  deck.forEach((emoji, index) => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.emoji = emoji;
    card.dataset.id = index;

    card.innerHTML = `
      <div class="card-back"></div>
      <div class="card-front">${emoji}</div>
    `;

    card.addEventListener('click', () => handleCardClick(card));
    DOM.board.appendChild(card);
  });
}

function handleCardClick(card) {
  if (gameState.lockBoard || card === gameState.firstCard || card.classList.contains('matched')) return;
  if (gameState.mode === 'ai' && gameState.currentPlayer === 2) return; // Bloqueia clique no turno da IA

  executeFlip(card);
}

function executeFlip(card) {
  if (!gameState.isTimerRunning) startTimer();

  card.classList.add('flipped');
  rememberCardForAI(card);

  if (!gameState.firstCard) {
    gameState.firstCard = card;
    return;
  }

  gameState.secondCard = card;
  gameState.moves++;
  DOM.movesCount.textContent = gameState.moves;
  
  checkMatch();
}

// Memorização parcial da IA (guarda até 6 últimas cartas vistas)
function rememberCardForAI(card) {
  if (gameState.mode !== 'ai') return;
  const existingIndex = gameState.aiMemory.findIndex(item => item.id === card.dataset.id);
  if (existingIndex === -1) {
    gameState.aiMemory.push({ id: card.dataset.id, emoji: card.dataset.emoji, element: card });
    if (gameState.aiMemory.length > 6) gameState.aiMemory.shift();
  }
}

function checkMatch() {
  const isMatch = gameState.firstCard.dataset.emoji === gameState.secondCard.dataset.emoji;

  if (isMatch) {
    handleMatchedPair();
  } else {
    handleMismatch();
  }
}

function handleMatchedPair() {
  gameState.firstCard.classList.add('matched');
  gameState.secondCard.classList.add('matched');

  // Limpa memória da IA das cartas pareadas
  if (gameState.mode === 'ai') {
    gameState.aiMemory = gameState.aiMemory.filter(
      item => item.id !== gameState.firstCard.dataset.id && item.id !== gameState.secondCard.dataset.id
    );
  }

  if (gameState.mode !== 'solo') {
    gameState.scores[gameState.currentPlayer]++;
    updateScoresUI();
  }

  gameState.matches++;
  resetTurn();

  if (gameState.matches === gameState.totalPairs) {
    handleVictory();
  } else if (gameState.mode === 'ai' && gameState.currentPlayer === 2) {
    // Robô joga novamente ao acertar
    setTimeout(playAITurn, 800);
  }
}

function handleMismatch() {
  gameState.lockBoard = true;
  
  // Adiciona animação de tremer nos erros
  gameState.firstCard.classList.add('shake');
  gameState.secondCard.classList.add('shake');

  setTimeout(() => {
    if (gameState.firstCard) {
      gameState.firstCard.classList.remove('flipped', 'shake');
    }
    if (gameState.secondCard) {
      gameState.secondCard.classList.remove('flipped', 'shake');
    }
    
    switchPlayer();
    resetTurn();

    if (gameState.mode === 'ai' && gameState.currentPlayer === 2) {
      setTimeout(playAITurn, 800);
    }
  }, 1000);
}

function switchPlayer() {
  if (gameState.mode === 'solo') return;
  gameState.currentPlayer = gameState.currentPlayer === 1 ? 2 : 1;
  updateTurnUI();
}

function updateTurnUI() {
  const name = gameState.currentPlayer === 1 
    ? 'Jogador 1' 
    : (gameState.mode === 'ai' ? 'Robô 🤖' : 'Jogador 2');
    
  DOM.currentPlayerName.textContent = name;
  
  DOM.p1Card.classList.toggle('active-turn', gameState.currentPlayer === 1);
  DOM.p2Card.classList.toggle('active-turn', gameState.currentPlayer === 2);
}

function updateScoresUI() {
  DOM.p1Score.textContent = gameState.scores[1];
  DOM.p2Score.textContent = gameState.scores[2];
}

/* ==========================================================================
   LÓGICA DO ROBÔ (IA)
   ========================================================================== */
function playAITurn() {
  if (gameState.matches === gameState.totalPairs) return;

  const availableCards = Array.from(document.querySelectorAll('.card:not(.flipped):not(.matched)'));
  if (availableCards.length === 0) return;

  let cardToFlip1 = null;
  let cardToFlip2 = null;

  // 1. Procura um par conhecido na memória
  for (let i = 0; i < gameState.aiMemory.length; i++) {
    for (let j = i + 1; j < gameState.aiMemory.length; j++) {
      if (gameState.aiMemory[i].emoji === gameState.aiMemory[j].emoji) {
        cardToFlip1 = gameState.aiMemory[i].element;
        cardToFlip2 = gameState.aiMemory[j].element;
        break;
      }
    }
    if (cardToFlip1) break;
  }

  // 2. Se não encontrou par na memória, escolhe uma carta aleatória
  if (!cardToFlip1) {
    cardToFlip1 = availableCards[Math.floor(Math.random() * availableCards.length)];
  }

  executeFlip(cardToFlip1);

  // Segundo clique da IA
  setTimeout(() => {
    if (!cardToFlip2) {
      // Verifica se a primeira carta aberta combina com algo da memória
      const matchInMemory = gameState.aiMemory.find(
        item => item.emoji === cardToFlip1.dataset.emoji && item.id !== cardToFlip1.dataset.id
      );

      if (matchInMemory) {
        cardToFlip2 = matchInMemory.element;
      } else {
        const remainingCards = availableCards.filter(c => c !== cardToFlip1);
        cardToFlip2 = remainingCards[Math.floor(Math.random() * remainingCards.length)];
      }
    }

    executeFlip(cardToFlip2);
  }, 700);
}

/* ==========================================================================
   UTILITÁRIOS
   ========================================================================== */
function resetTurn() {
  gameState.firstCard = null;
  gameState.secondCard = null;
  gameState.lockBoard = false;
}

function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function startTimer() {
  gameState.isTimerRunning = true;
  gameState.timerInterval = setInterval(() => {
    gameState.secondsElapsed++;
    const m = Math.floor(gameState.secondsElapsed / 60).toString().padStart(2, '0');
    const s = (gameState.secondsElapsed % 60).toString().padStart(2, '0');
    DOM.timer.textContent = `${m}:${s}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(gameState.timerInterval);
  gameState.isTimerRunning = false;
}

function handleVictory() {
  stopTimer();
  
  if (gameState.mode === 'solo') {
    DOM.winnerTitle.textContent = '🎈 VOCÊ VENCEU!';
    DOM.winnerMessage.textContent = 'Parabéns, você encontrou todos os brinquedos!';
  } else {
    const s1 = gameState.scores[1];
    const s2 = gameState.scores[2];
    
    if (s1 > s2) {
      DOM.winnerTitle.textContent = '🎉 JOGADOR 1 VENCEU!';
    } else if (s2 > s1) {
      DOM.winnerTitle.textContent = gameState.mode === 'ai' ? '🤖 O ROBÔ VENCEU!' : '🎉 JOGADOR 2 VENCEU!';
    } else {
      DOM.winnerTitle.textContent = '🤝 EMPATE!';
    }
    DOM.winnerMessage.textContent = `Placar Final: ${s1} x ${s2}`;
  }

  DOM.finalMoves.textContent = gameState.moves;
  DOM.finalTime.textContent = DOM.timer.textContent;
  DOM.modal.classList.remove('hidden');
}