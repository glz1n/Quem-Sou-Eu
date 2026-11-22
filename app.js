// ==========================================================================
// NA TESTA! - LÓGICA PRINCIPAL DO JOGO
// ==========================================================================

class HeadsUpGame {
  constructor() {
    // Configurações persistentes
    this.settings = {
      roundTime: parseInt(localStorage.getItem('headsup_round_time') || '60', 10),
      soundEnabled: localStorage.getItem('headsup_sound') !== 'false',
      vibrationEnabled: localStorage.getItem('headsup_vibration') !== 'false',
      mirrorEnabled: localStorage.getItem('headsup_mirror') === 'true'
    };

    // Estado do jogo
    this.currentCategory = null;
    this.wordsQueue = [];
    this.currentWord = '';
    this.correctWords = [];
    this.skippedWords = [];
    this.score = 0;
    this.timeRemaining = this.settings.roundTime;
    this.timerInterval = null;
    this.countdownInterval = null;
    this.isPaused = false;
    this.gameState = 'HOME'; // HOME, COUNTDOWN, PLAYING, SUCCESS, TIMES_UP

    // Detecção do toque triplo (3 toques para acertar)
    this.tapCount = 0;
    this.tapResetTimeout = null;
    this.tapWindowMs = 1200; // Janela de tempo para os 3 toques

    this.cacheDOMElements();
    this.initEventListeners();
    this.applySettingsToUI();
    this.renderCategoryCards();
  }

  // Cache dos elementos de interface
  cacheDOMElements() {
    this.screens = {
      home: document.getElementById('screen-home'),
      countdown: document.getElementById('screen-countdown'),
      game: document.getElementById('screen-game'),
      success: document.getElementById('screen-success'),
      timesup: document.getElementById('screen-timesup')
    };

    this.modals = {
      settings: document.getElementById('modal-settings'),
      rules: document.getElementById('modal-rules')
    };

    // Elementos da Tela Inicial
    this.categoriesGrid = document.getElementById('categories-grid');
    this.homeTimeBadge = document.getElementById('home-current-time-badge');

    // Elementos da Contagem Regressiva
    this.countdownNumber = document.getElementById('countdown-number');

    // Elementos da Tela do Jogo
    this.gameCategoryBadge = document.getElementById('game-category-badge');
    this.gameScoreDisplay = document.getElementById('game-current-score');
    this.gameTimerContainer = document.getElementById('game-timer-container');
    this.gameTimerText = document.getElementById('game-timer-text');
    this.gameWordDisplay = document.getElementById('game-word-display');
    this.gameCategoryHint = document.getElementById('game-category-hint');
    this.wordCardWrapper = document.getElementById('word-card-wrapper');
    this.touchArea = document.getElementById('touch-area');

    // Indicador dos 3 toques
    this.tapDots = [
      document.getElementById('tap-dot-1'),
      document.getElementById('tap-dot-2'),
      document.getElementById('tap-dot-3')
    ];

    // Elementos da Tela de Sucesso
    this.successWordText = document.getElementById('success-word-text');

    // Elementos da Tela de Fim de Jogo (Acabou o Tempo)
    this.finalScoreNumber = document.getElementById('final-score-number');
    this.finalCategoryName = document.getElementById('final-category-name');
    this.finalTimeUsed = document.getElementById('final-time-used');
    this.finalSkippedCount = document.getElementById('final-skipped-count');
    this.wordsRecapList = document.getElementById('words-recap-list');

    // Botões
    this.btnOpenRules = document.getElementById('btn-open-rules');
    this.btnOpenSettings = document.getElementById('btn-open-settings');
    this.btnToggleFullscreen = document.getElementById('btn-toggle-fullscreen');
    this.fullscreenIcon = document.getElementById('fullscreen-icon');
    this.btnGameSkip = document.getElementById('btn-game-skip');
    this.btnGameEndEarly = document.getElementById('btn-game-end-early');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnBackHome = document.getElementById('btn-back-home');
    this.btnCloseSettings = document.getElementById('btn-close-settings');
    this.btnSaveSettings = document.getElementById('btn-save-settings');
    this.btnCloseRules = document.getElementById('btn-close-rules');
    this.btnUnderstoodRules = document.getElementById('btn-understood-rules');

    // Configurações Inputs
    this.timeButtons = document.querySelectorAll('.time-btn');
    this.toggleSound = document.getElementById('setting-sound');
    this.toggleVibration = document.getElementById('setting-vibration');
    this.toggleMirror = document.getElementById('setting-mirror');
  }

  // Inicialização de Listeners
  initEventListeners() {
    // Abertura e fechamento de Modais
    this.btnOpenRules.addEventListener('click', () => this.openModal(this.modals.rules));
    this.btnCloseRules.addEventListener('click', () => this.closeModal(this.modals.rules));
    this.btnUnderstoodRules.addEventListener('click', () => this.closeModal(this.modals.rules));

    this.btnOpenSettings.addEventListener('click', () => this.openModal(this.modals.settings));
    this.btnCloseSettings.addEventListener('click', () => this.closeModal(this.modals.settings));
    this.btnSaveSettings.addEventListener('click', () => this.closeModal(this.modals.settings));

    // Fechar modal ao clicar fora
    [this.modals.settings, this.modals.rules].forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeModal(modal);
      });
    });

    // Configurações de tempo (60, 120, 180s)
    this.timeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const time = parseInt(btn.dataset.time, 10);
        this.setRoundTime(time);
      });
    });

    // Switches de configurações
    this.toggleSound.addEventListener('change', (e) => {
      this.settings.soundEnabled = e.target.checked;
      sounds.enabled = this.settings.soundEnabled;
      localStorage.setItem('headsup_sound', this.settings.soundEnabled);
    });

    this.toggleVibration.addEventListener('change', (e) => {
      this.settings.vibrationEnabled = e.target.checked;
      localStorage.setItem('headsup_vibration', this.settings.vibrationEnabled);
    });

    this.toggleMirror.addEventListener('change', (e) => {
      this.settings.mirrorEnabled = e.target.checked;
      document.body.classList.toggle('mirror-mode', this.settings.mirrorEnabled);
      localStorage.setItem('headsup_mirror', this.settings.mirrorEnabled);
    });

    // Fullscreen Toggle
    this.btnToggleFullscreen.addEventListener('click', () => this.toggleFullscreen());

    // Detecção dos 3 Toques na Tela Central do Jogo
    // Usamos pointerdown para resposta instantânea sem lag no mobile
    this.touchArea.addEventListener('pointerdown', (e) => {
      if (this.gameState === 'PLAYING') {
        this.registerTap();
      }
    });

    // Botões de Ação do Jogo
    this.btnGameSkip.addEventListener('click', (e) => {
      e.stopPropagation();
      this.skipWord();
    });

    this.btnGameEndEarly.addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm('Deseja realmente encerrar esta rodada agora?')) {
        this.endRound();
      }
    });

    // Botões de Fim de Jogo
    this.btnPlayAgain.addEventListener('click', () => {
      if (this.currentCategory) {
        this.startCountdown(this.currentCategory);
      } else {
        this.showScreen('home');
      }
    });

    this.btnBackHome.addEventListener('click', () => {
      this.showScreen('home');
    });

    // Suporte a Teclado (para testes no PC)
    window.addEventListener('keydown', (e) => {
      if (this.gameState === 'PLAYING') {
        if (e.code === 'Space') {
          e.preventDefault();
          this.registerTap();
        } else if (e.code === 'KeyS' || e.code === 'KeyP') {
          e.preventDefault();
          this.skipWord();
        } else if (e.code === 'Escape') {
          this.endRound();
        }
      }
    });
  }

  // Renderizar os cards de categorias disponíveis na tela inicial
  renderCategoryCards() {
    this.categoriesGrid.innerHTML = '';
    
    GAME_CATEGORIES.forEach(category => {
      const card = document.createElement('div');
      card.className = 'category-card';
      card.style.setProperty('--card-color', category.color);

      card.innerHTML = `
        <div class="category-icon-box" style="background: ${category.color}">
          <span>${category.icon}</span>
        </div>
        <div class="category-info">
          <h3 class="category-name">${category.name}</h3>
          <p class="category-desc">${category.description}</p>
        </div>
        <div class="category-play-btn" aria-label="Jogar">
          <span>▶</span>
        </div>
      `;

      card.addEventListener('click', () => {
        sounds.playTap();
        this.startCountdown(category);
      });

      this.categoriesGrid.appendChild(card);
    });
  }

  // Aplica configurações salvas na interface
  applySettingsToUI() {
    sounds.enabled = this.settings.soundEnabled;
    this.toggleSound.checked = this.settings.soundEnabled;
    this.toggleVibration.checked = this.settings.vibrationEnabled;
    this.toggleMirror.checked = this.settings.mirrorEnabled;
    document.body.classList.toggle('mirror-mode', this.settings.mirrorEnabled);

    this.timeButtons.forEach(btn => {
      const isActive = parseInt(btn.dataset.time, 10) === this.settings.roundTime;
      btn.classList.toggle('active', isActive);
    });

    this.homeTimeBadge.textContent = `${this.settings.roundTime}s`;
  }

  // Configura o tempo da rodada (60s, 120s, 180s)
  setRoundTime(seconds) {
    this.settings.roundTime = seconds;
    localStorage.setItem('headsup_round_time', seconds);
    this.timeButtons.forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.time, 10) === seconds);
    });
    this.homeTimeBadge.textContent = `${seconds}s`;
    sounds.playTap();
  }

  // Alterna entre telas
  showScreen(screenName) {
    Object.keys(this.screens).forEach(key => {
      this.screens[key].classList.toggle('active', key === screenName);
    });
    this.gameState = screenName.toUpperCase();
  }

  // Modal helpers
  openModal(modal) {
    sounds.playTap();
    modal.classList.add('active');
  }

  closeModal(modal) {
    sounds.playTap();
    modal.classList.remove('active');
  }

  // Fullscreen Helper
  toggleFullscreen() {
    sounds.playTap();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        if (this.fullscreenIcon) this.fullscreenIcon.textContent = '🗗';
      }).catch(err => {
        console.warn('Erro ao ativar tela cheia:', err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
          if (this.fullscreenIcon) this.fullscreenIcon.textContent = '⛶';
        });
      }
    }
  }

  // Vibração Tátil no Mobile
  vibrate(pattern) {
    if (this.settings.vibrationEnabled && navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        // Ignora caso restrito por permissões do navegador
      }
    }
  }

  // Iniciar a Contagem Regressiva 3, 2, 1, JÁ!
  startCountdown(category) {
    this.currentCategory = category;
    this.showScreen('countdown');

    let count = 3;
    this.countdownNumber.textContent = count;
    sounds.playCountdownTick();
    this.vibrate(60);

    clearInterval(this.countdownInterval);
    this.countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        this.countdownNumber.textContent = count;
        sounds.playCountdownTick();
        this.vibrate(60);
      } else if (count === 0) {
        this.countdownNumber.textContent = 'JÁ!';
        sounds.playCountdownGo();
        this.vibrate([100, 50, 100]);
      } else {
        clearInterval(this.countdownInterval);
        this.startRound();
      }
    }, 1000);
  }

  // Embaralha array de palavras (Fisher-Yates)
  shuffleWords(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Iniciar a Rodada de Jogo
  startRound() {
    this.wordsQueue = this.shuffleWords(this.currentCategory.words);
    this.correctWords = [];
    this.skippedWords = [];
    this.score = 0;
    this.timeRemaining = this.settings.roundTime;
    this.resetTapCounter();

    // Atualiza cabeçalho do jogo
    this.gameCategoryBadge.textContent = `${this.currentCategory.icon} ${this.currentCategory.name}`;
    this.gameScoreDisplay.textContent = '0';
    this.gameCategoryHint.textContent = this.currentCategory.name;

    this.showScreen('game');
    this.nextWord();
    this.startTimer();
  }

  // Avançar para a próxima palavra
  nextWord() {
    if (this.wordsQueue.length === 0) {
      // Se acabaram as palavras, re-embaralha
      this.wordsQueue = this.shuffleWords(this.currentCategory.words);
    }

    this.currentWord = this.wordsQueue.pop();
    this.gameWordDisplay.textContent = this.currentWord;

    // Efeito de entrada suave da palavra
    this.wordCardWrapper.style.transform = 'scale(0.92)';
    setTimeout(() => {
      this.wordCardWrapper.style.transform = 'scale(1)';
    }, 50);

    this.resetTapCounter();
  }

  // ==========================================================================
  // MOTOR DE TOQUE TRIPLO (3 TOQUES PARA ACERTAR)
  // Requisito: "se a pessoa acertar ela clica 3 vezes na tela e fica verde
  // escrito voce acertou"
  // ==========================================================================
  registerTap() {
    if (this.gameState !== 'PLAYING') return;

    this.tapCount++;

    // Limpa timeout anterior de inatividade
    clearTimeout(this.tapResetTimeout);

    // Efeito sonoro e feedback visual por toque
    if (this.tapCount === 1) {
      sounds.playTap(1.0);
      this.vibrate(40);
      this.updateTapDots(1);
    } else if (this.tapCount === 2) {
      sounds.playTap(1.25);
      this.vibrate(40);
      this.updateTapDots(2);
    } else if (this.tapCount >= 3) {
      // 3º Toque: ACERTOU!
      this.updateTapDots(3);
      this.handleCorrect();
      return;
    }

    // Se a pessoa parar de tocar por mais de 750ms, reseta a contagem
    this.tapResetTimeout = setTimeout(() => {
      this.resetTapCounter();
    }, 750);
  }

  // Atualiza as bolinhas indicadoras dos toques
  updateTapDots(count) {
    this.tapDots.forEach((dot, index) => {
      dot.classList.toggle('active', index < count);
    });
  }

  // Reseta as bolinhas e a contagem de toques
  resetTapCounter() {
    this.tapCount = 0;
    clearTimeout(this.tapResetTimeout);
    this.updateTapDots(0);
  }

  // Quando o jogador acerta a palavra (após 3 toques)
  handleCorrect() {
    this.correctWords.push(this.currentWord);
    this.score++;
    this.gameScoreDisplay.textContent = this.score;

    // Atualiza texto da tela de sucesso
    this.successWordText.textContent = this.currentWord;

    // Toca som triunfante e vibração festiva
    sounds.playCorrect();
    this.vibrate([100, 60, 150]);

    // Chuva de confetes!
    if (confetti) {
      confetti.burst(65);
    }

    // Transiciona para a tela verde com "VOCÊ ACERTOU!"
    this.showScreen('success');

    // Após 1 segundo, avança para a próxima palavra e volta para a tela de jogo
    setTimeout(() => {
      if (this.gameState === 'SUCCESS') {
        this.showScreen('game');
        this.nextWord();
      }
    }, 1000);
  }

  // Pular palavra (caso difícil)
  skipWord() {
    if (this.gameState !== 'PLAYING') return;

    sounds.playSkip();
    this.vibrate(80);
    this.skippedWords.push(this.currentWord);

    // Animação de saída para a esquerda
    this.wordCardWrapper.style.transform = 'translateX(-30px) scale(0.95)';
    this.wordCardWrapper.style.opacity = '0.6';

    setTimeout(() => {
      this.wordCardWrapper.style.transform = 'scale(1)';
      this.wordCardWrapper.style.opacity = '1';
      this.nextWord();
    }, 180);
  }

  // Cronômetro da Partida
  startTimer() {
    clearInterval(this.timerInterval);
    this.updateTimerDisplay();

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      this.updateTimerDisplay();

      // Aviso sonoro nos últimos 5 segundos
      if (this.timeRemaining <= 5 && this.timeRemaining > 0) {
        sounds.playWarningTick();
        this.vibrate(50);
      }

      // Fim do tempo
      if (this.timeRemaining <= 0) {
        clearInterval(this.timerInterval);
        this.endRound();
      }
    }, 1000);
  }

  // Formata e exibe o tempo pequeno no canto superior direito
  updateTimerDisplay() {
    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    this.gameTimerText.textContent = formatted;

    // Se restarem 10 segundos ou menos, destaca o timer com pulso vermelho
    const isUrgent = this.timeRemaining <= 10;
    this.gameTimerContainer.classList.toggle('timer-urgent', isUrgent);
  }

  // ==========================================================================
  // FIM DA RODADA (ACABOU O TEMPO!)
  // Requisito: "quando acabar o tempo ele troca pra uma tela escrito acabou o tempo!"
  // ==========================================================================
  endRound() {
    clearInterval(this.timerInterval);
    clearInterval(this.countdownInterval);

    sounds.playTimesUp();
    this.vibrate([200, 100, 200]);

    // Preenche dados do resumo
    this.finalScoreNumber.textContent = this.score;
    this.finalCategoryName.textContent = this.currentCategory ? this.currentCategory.name : '-';
    this.finalTimeUsed.textContent = `${this.settings.roundTime}s`;
    this.finalSkippedCount.textContent = this.skippedWords.length;

    // Renderiza tags das palavras acertadas
    this.wordsRecapList.innerHTML = '';
    if (this.correctWords.length > 0) {
      this.correctWords.forEach(word => {
        const tag = document.createElement('span');
        tag.className = 'word-tag-correct';
        tag.textContent = `✓ ${word}`;
        this.wordsRecapList.appendChild(tag);
      });

      // Confete se acertou pelo menos 1
      if (confetti) {
        setTimeout(() => confetti.burst(50), 300);
      }
    } else {
      this.wordsRecapList.innerHTML = '<span class="words-tags-empty">Nenhuma palavra acertada nesta rodada. Tente novamente!</span>';
    }

    this.showScreen('timesup');
  }
}

// Inicializa a aplicação assim que o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  window.gameApp = new HeadsUpGame();
});
