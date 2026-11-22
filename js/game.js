// ==========================================================================
// NA TESTA! - LÓGICA PRINCIPAL DO JOGO (COM UI MODAL, WAKE LOCK E TOQUES ULTRA-ROBUSTOS)
// ==========================================================================

class HeadsUpGame {
  constructor() {
    // Configurações salvas no localStorage
    this.settings = {
      roundTime: parseInt(localStorage.getItem('headsup_round_time') || '60', 10),
      soundEnabled: localStorage.getItem('headsup_sound') !== 'false',
      vibrationEnabled: localStorage.getItem('headsup_vibration') !== 'false',
      mirrorEnabled: localStorage.getItem('headsup_mirror') === 'true'
    };

    // Estado do jogo
    this.currentCategory = null;
    this.wordsQueue = [];
    this.usedWords = new Set();
    this.currentWord = '';
    this.correctWords = [];
    this.skippedWords = [];
    this.score = 0;
    this.timeRemaining = this.settings.roundTime;
    this.timerInterval = null;
    this.countdownInterval = null;
    this.successCountdownInterval = null;
    this.isTimerPaused = false;
    this.gameState = 'HOME'; // HOME, COUNTDOWN, PLAYING, SUCCESS, TIMES_UP

    // Detecção do toque triplo (3 toques para acertar)
    this.tapCount = 0;
    this.tapResetTimeout = null;
    this.tapWindowMs = 1800; // Janela confortável de 1.8 segundos entre toques
    this.lastTapTimestamp = 0;

    // Wake Lock para manter a tela do celular sempre ligada na testa
    this.wakeLock = null;
    this.noSleepMedia = null;

    this.cacheDOMElements();
    this.initEventListeners();
    this.applySettingsToUI();
    this.renderCategoryCards();
    this.setupWakeLockListeners();
  }

  // Helper para verificar se a rodada está em andamento
  isPlaying() {
    return this.gameState === 'PLAYING' || this.gameState === 'GAME';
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
      rules: document.getElementById('modal-rules'),
      confirmExit: document.getElementById('modal-confirm-exit')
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
    this.tapFeedbackLabel = document.getElementById('tap-feedback-label');

    // Indicador dos 3 toques
    this.tapDots = [
      document.getElementById('tap-dot-1'),
      document.getElementById('tap-dot-2'),
      document.getElementById('tap-dot-3')
    ];

    // Elementos da Tela de Sucesso
    this.successWordText = document.getElementById('success-word-text');
    this.successCountdownNum = document.getElementById('success-countdown-num');
    this.successRingProgress = document.getElementById('success-ring-progress');
    this.btnSuccessSkipWait = document.getElementById('btn-success-skip-wait');

    // Elementos da Tela de Fim de Jogo (Acabou o Tempo)
    this.finalScoreNumber = document.getElementById('final-score-number');
    this.finalCategoryName = document.getElementById('final-category-name');
    this.finalTimeUsed = document.getElementById('final-time-used');
    this.finalSkippedCount = document.getElementById('final-skipped-count');
    this.wordsRecapList = document.getElementById('words-recap-list');

    // Botões de Navegação & Ação
    this.btnOpenRules = document.getElementById('btn-open-rules');
    this.btnOpenSettings = document.getElementById('btn-open-settings');
    this.btnToggleFullscreen = document.getElementById('btn-toggle-fullscreen');
    this.fullscreenIcon = document.getElementById('fullscreen-icon');
    
    // Botões do Jogo
    this.btnGameSkip = document.getElementById('btn-game-skip');
    this.btnGameDirectCorrect = document.getElementById('btn-game-direct-correct');
    this.btnGameEndEarly = document.getElementById('btn-game-end-early');
    
    // Botões de Fim de Jogo
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnBackHome = document.getElementById('btn-back-home');
    
    // Botões de Modais
    this.btnCloseSettings = document.getElementById('btn-close-settings');
    this.btnSaveSettings = document.getElementById('btn-save-settings');
    this.btnCloseRules = document.getElementById('btn-close-rules');
    this.btnUnderstoodRules = document.getElementById('btn-understood-rules');
    this.btnCancelExitX = document.getElementById('btn-cancel-exit-x');
    this.btnContinuePlaying = document.getElementById('btn-continue-playing');
    this.btnConfirmEndRound = document.getElementById('btn-confirm-end-round');

    // Configurações Inputs
    this.timeButtons = document.querySelectorAll('.time-btn');
    this.toggleSound = document.getElementById('setting-sound');
    this.toggleVibration = document.getElementById('setting-vibration');
    this.toggleMirror = document.getElementById('setting-mirror');
  }

  // ==========================================================================
  // SCREEN WAKE LOCK: IMPEDE QUE A TELA DO CELULAR APAGUE DURANTE A PARTIDA
  // ==========================================================================
  async enableKeepScreenAlive() {
    if ('wakeLock' in navigator) {
      try {
        if (!this.wakeLock) {
          this.wakeLock = await navigator.wakeLock.request('screen');
          this.wakeLock.addEventListener('release', () => {
            this.wakeLock = null;
          });
          console.log('✅ Screen Wake Lock ativado');
        }
      } catch (err) {
        console.warn('Wake Lock notice:', err);
      }
    }

    // Fallback silencioso para iOS Safari antigo
    if (!this.noSleepMedia) {
      try {
        const video = document.createElement('video');
        video.setAttribute('playsinline', '');
        video.setAttribute('muted', '');
        video.setAttribute('loop', '');
        video.muted = true;
        video.style.position = 'fixed';
        video.style.top = '-9999px';
        video.style.left = '-9999px';
        video.style.width = '1px';
        video.style.height = '1px';
        video.style.opacity = '0.01';
        video.src = 'data:video/mp4;base64,AAAAHGZ0eXBtcDQyAAAAAW1wNDJpc29tYXZjMQAAACJtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAU10cmFrAAAAXHRraGQAAAABAAAAAA';
        document.body.appendChild(video);
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {});
        }
        this.noSleepMedia = video;
      } catch (e) {}
    }
  }

  disableKeepScreenAlive() {
    if (this.wakeLock) {
      this.wakeLock.release().catch(() => {});
      this.wakeLock = null;
    }
    if (this.noSleepMedia) {
      try {
        this.noSleepMedia.pause();
        this.noSleepMedia.remove();
      } catch (e) {}
      this.noSleepMedia = null;
    }
  }

  setupWakeLockListeners() {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.isPlaying()) {
        this.enableKeepScreenAlive();
      }
    });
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
    [this.modals.settings, this.modals.rules, this.modals.confirmExit].forEach(modal => {
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            this.closeModal(modal);
            if (modal === this.modals.confirmExit) {
              this.resumeGameTimer();
            }
          }
        });
      }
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

    // ==========================================================================
    // DETECÇÃO DE TOQUE TRIPLO NA TELA INTEIRA (QUALQUER LUGAR DA TELA)
    // ==========================================================================
    const handleScreenTap = (e) => {
      if (!this.isPlaying()) return;

      // Se qualquer modal estiver aberto, não conta toque do jogo
      if (this.modals.confirmExit.classList.contains('active')) return;

      // Se o clique foi nos botões de ação ou na barra superior, não conta toque da tela
      if (e.target.closest('.game-action-btn') || e.target.closest('.game-top-bar') || e.target.closest('.modal-card')) {
        return;
      }

      // Previne zoom duplo nativo em smartphones
      if (e.cancelable && e.type !== 'click') {
        e.preventDefault();
      }

      this.registerTap();
    };

    // Vincula na tela inteira do jogo
    this.screens.game.addEventListener('pointerdown', handleScreenTap, { passive: false });

    // Helper robusto para botões de ação responderem instantaneamente a toque e clique
    const bindAction = (button, action) => {
      if (!button) return;
      let lastTrigger = 0;

      const run = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        const now = Date.now();
        if (now - lastTrigger < 200) return; // Debounce suave
        lastTrigger = now;
        action();
      };

      button.addEventListener('pointerdown', run, { passive: false });
      button.addEventListener('click', run);
    };

    // Botão Pular Palavra
    bindAction(this.btnGameSkip, () => this.skipWord());

    // Botão Acerto Direto (+1 Ponto)
    bindAction(this.btnGameDirectCorrect, () => this.handleCorrect());

    // Botão Sair da Rodada -> Abre Modal Bonito e Pausa o Cronômetro
    bindAction(this.btnGameEndEarly, () => {
      this.pauseGameTimer();
      this.openModal(this.modals.confirmExit);
    });

    // Ações do Modal de Saída
    bindAction(this.btnContinuePlaying, () => {
      this.closeModal(this.modals.confirmExit);
      this.resumeGameTimer();
    });

    bindAction(this.btnCancelExitX, () => {
      this.closeModal(this.modals.confirmExit);
      this.resumeGameTimer();
    });

    bindAction(this.btnConfirmEndRound, () => {
      this.closeModal(this.modals.confirmExit);
      this.endRound();
    });

    // Pular espera na tela de sucesso
    bindAction(this.btnSuccessSkipWait, () => {
      this.skipSuccessCountdown();
    });

    // Botões de Fim de Jogo
    bindAction(this.btnPlayAgain, () => {
      if (this.currentCategory) {
        this.startCountdown(this.currentCategory);
      } else {
        this.showScreen('home');
      }
    });

    bindAction(this.btnBackHome, () => {
      this.showScreen('home');
    });

    // Suporte a Teclado (para testes no PC)
    window.addEventListener('keydown', (e) => {
      if (this.isPlaying()) {
        if (e.code === 'Space') {
          e.preventDefault();
          this.registerTap();
        } else if (e.code === 'Enter') {
          e.preventDefault();
          this.handleCorrect();
        } else if (e.code === 'KeyS' || e.code === 'KeyP') {
          e.preventDefault();
          this.skipWord();
        } else if (e.code === 'Escape') {
          this.pauseGameTimer();
          this.openModal(this.modals.confirmExit);
        }
      }
    });

    // Desbloqueia Web Audio no primeiro toque do usuário
    const unlockAudio = () => {
      sounds.resume();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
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
    
    // Normalização do estado
    if (screenName === 'game') {
      this.gameState = 'PLAYING';
    } else {
      this.gameState = screenName.toUpperCase();
    }
  }

  // Modal helpers
  openModal(modal) {
    if (!modal) return;
    sounds.playTap();
    modal.classList.add('active');
  }

  closeModal(modal) {
    if (!modal) return;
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
        console.warn('Tela cheia notice:', err);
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
      } catch (e) {}
    }
  }

  // Iniciar a Contagem Regressiva 3, 2, 1, JÁ!
  startCountdown(category) {
    this.currentCategory = category;
    this.showScreen('countdown');

    // Liga o Screen Wake Lock já na contagem
    this.enableKeepScreenAlive();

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
    this.usedWords = new Set(); // proteção anti-repetição
    this.correctWords = [];
    this.skippedWords = [];
    this.score = 0;
    this.timeRemaining = this.settings.roundTime;
    this.isTimerPaused = false;
    this.resetTapCounter();

    // Garante que a tela continue ligada sem apagar
    this.enableKeepScreenAlive();

    // Atualiza cabeçalho do jogo
    this.gameCategoryBadge.textContent = `${this.currentCategory.icon} ${this.currentCategory.name}`;
    this.gameScoreDisplay.textContent = '0';
    this.gameCategoryHint.textContent = this.currentCategory.name;

    this.showScreen('game');
    this.gameState = 'PLAYING';
    this.nextWord();
    this.startTimer();
  }

  // Avançar para a próxima palavra (sem repetição)
  nextWord() {
    // Remove palavras já usadas da fila
    this.wordsQueue = this.wordsQueue.filter(w => !this.usedWords.has(w));

    // Se a fila ficou vazia, todas foram usadas — reinicia e embaralha novamente
    if (this.wordsQueue.length === 0) {
      this.usedWords.clear();
      this.wordsQueue = this.shuffleWords(this.currentCategory.words);
    }

    this.currentWord = this.wordsQueue.pop();
    this.usedWords.add(this.currentWord);
    this.gameWordDisplay.textContent = this.currentWord;

    // Efeito de entrada suave da palavra
    this.wordCardWrapper.style.transform = 'scale(0.92)';
    setTimeout(() => {
      this.wordCardWrapper.style.transform = 'scale(1)';
    }, 50);

    this.resetTapCounter();
  }

  // ==========================================================================
  // MOTOR DE TOQUE TRIPLO ROBUSTO (3 TOQUES PARA ACERTAR)
  // Requisito: "se a pessoa acertar ela clica 3 vezes na tela e fica verde
  // escrito voce acertou"
  // ==========================================================================
  registerTap() {
    if (!this.isPlaying()) return;

    // Evita disparo duplicado acidental se tocar com 2 dedos juntos
    const now = Date.now();
    if (now - this.lastTapTimestamp < 60) return;
    this.lastTapTimestamp = now;

    this.tapCount++;

    // Limpa timeout anterior de inatividade
    clearTimeout(this.tapResetTimeout);

    // Feedback sonoro, visual e tátil para cada um dos 3 toques
    if (this.tapCount === 1) {
      sounds.playTap(1.0);
      this.vibrate(40);
      this.updateTapDots(1);
      this.setTapFlash(1);
      if (this.tapFeedbackLabel) {
        this.tapFeedbackLabel.textContent = 'Toque 1 de 3! (mais 2)...';
      }
    } else if (this.tapCount === 2) {
      sounds.playTap(1.3);
      this.vibrate(50);
      this.updateTapDots(2);
      this.setTapFlash(2);
      if (this.tapFeedbackLabel) {
        this.tapFeedbackLabel.textContent = 'Toque 2 de 3! (mais 1)...';
      }
    } else if (this.tapCount >= 3) {
      // 3º Toque: ACERTOU!
      this.updateTapDots(3);
      if (this.tapFeedbackLabel) {
        this.tapFeedbackLabel.textContent = '3 de 3! ACERTOU!';
      }
      this.handleCorrect();
      return;
    }

    // Janela confortável de 1800ms para o próximo toque (ideal para o telefone na testa)
    this.tapResetTimeout = setTimeout(() => {
      this.resetTapCounter();
    }, this.tapWindowMs);
  }

  // Brilho na borda da tela a cada toque
  setTapFlash(level) {
    this.screens.game.classList.remove('tap-flash-1', 'tap-flash-2');
    if (level === 1) {
      this.screens.game.classList.add('tap-flash-1');
    } else if (level === 2) {
      this.screens.game.classList.add('tap-flash-2');
    }
  }

  // Atualiza as bolinhas indicadoras dos toques
  updateTapDots(count) {
    this.tapDots.forEach((dot, index) => {
      if (dot) {
        dot.classList.toggle('active', index < count);
      }
    });
  }

  // Reseta as bolinhas e a contagem de toques
  resetTapCounter() {
    this.tapCount = 0;
    clearTimeout(this.tapResetTimeout);
    this.updateTapDots(0);
    this.setTapFlash(0);
    if (this.tapFeedbackLabel) {
      this.tapFeedbackLabel.textContent = 'Toque 3 vezes na tela ao acertar';
    }
  }

  // Quando o jogador acerta a palavra (após 3 toques ou botão direto)
  handleCorrect() {
    if (!this.isPlaying()) return;

    this.correctWords.push(this.currentWord);
    this.score++;
    this.gameScoreDisplay.textContent = this.score;

    // Atualiza texto da tela de sucesso
    this.successWordText.textContent = this.currentWord;

    // Toca som triunfante e vibração festiva
    sounds.playCorrect();
    this.vibrate([100, 60, 150]);

    // Chuva de confetes
    if (confetti) confetti.burst(65);

    // Vai para a tela verde
    this.showScreen('success');
    this.gameState = 'SUCCESS';

    // Pausa o cronômetro principal durante a tela de sucesso
    this.isTimerPaused = true;

    // Inicia contagem regressiva de 5s
    this.startSuccessCountdown(5);
  }

  // Contagem regressiva de 5s na tela de sucesso
  startSuccessCountdown(seconds) {
    clearInterval(this.successCountdownInterval);

    const CIRCUMFERENCE = 119.4; // 2π × r=19
    let remaining = seconds;

    const updateRing = (rem) => {
      const pct = rem / seconds;
      const offset = CIRCUMFERENCE * (1 - pct);
      if (this.successRingProgress) {
        this.successRingProgress.style.strokeDashoffset = offset;
      }
      if (this.successCountdownNum) {
        this.successCountdownNum.textContent = rem;
      }
    };

    // Estado inicial imediato (sem transição no primeiro frame)
    if (this.successRingProgress) {
      this.successRingProgress.style.transition = 'none';
      this.successRingProgress.style.strokeDashoffset = 0;
      // Força reflow antes de ativar transição
      void this.successRingProgress.getBoundingClientRect();
      this.successRingProgress.style.transition = 'stroke-dashoffset 1s linear';
    }
    updateRing(remaining);

    this.successCountdownInterval = setInterval(() => {
      remaining--;
      updateRing(remaining);

      if (remaining <= 0) {
        clearInterval(this.successCountdownInterval);
        if (this.gameState === 'SUCCESS') {
          this.goToNextWordFromSuccess();
        }
      }
    }, 1000);
  }

  // Pula a espera e vai direto para a próxima palavra
  skipSuccessCountdown() {
    clearInterval(this.successCountdownInterval);
    if (this.gameState === 'SUCCESS') {
      this.goToNextWordFromSuccess();
    }
  }

  // Volta ao jogo e carrega próxima palavra
  goToNextWordFromSuccess() {
    this.showScreen('game');
    this.gameState = 'PLAYING';
    // Retoma o cronômetro principal ao voltar pro jogo
    this.isTimerPaused = false;
    this.nextWord();
  }

  // Pular palavra
  skipWord() {
    if (!this.isPlaying()) return;

    sounds.playSkip();
    this.vibrate(80);
    this.skippedWords.push(this.currentWord);

    // Animação de saída para a esquerda
    this.wordCardWrapper.style.transform = 'translateX(-35px) scale(0.94)';
    this.wordCardWrapper.style.opacity = '0.5';

    setTimeout(() => {
      this.wordCardWrapper.style.transform = 'scale(1)';
      this.wordCardWrapper.style.opacity = '1';
      this.nextWord();
    }, 150);
  }

  // Pausar o cronômetro (quando abre o modal de confirmação de saída)
  pauseGameTimer() {
    this.isTimerPaused = true;
  }

  // Retomar o cronômetro
  resumeGameTimer() {
    this.isTimerPaused = false;
  }

  // Cronômetro da Partida
  startTimer() {
    clearInterval(this.timerInterval);
    this.updateTimerDisplay();

    this.timerInterval = setInterval(() => {
      if (this.isTimerPaused) return;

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
  // ==========================================================================
  endRound() {
    clearInterval(this.timerInterval);
    clearInterval(this.countdownInterval);
    clearInterval(this.successCountdownInterval);

    // Libera o Wake Lock quando a rodada termina
    this.disableKeepScreenAlive();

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
