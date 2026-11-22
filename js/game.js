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

    // Sistema de Jogadores da Roda
    const saved = localStorage.getItem('headsup_players');
    let parsed = [];
    try { parsed = JSON.parse(saved); } catch (e) {}
    const legacyNames = ['Amanda', 'Junior', 'Rachel', 'Gui'];
    const isLegacy = Array.isArray(parsed) && (parsed.length === 0 || (parsed.length === 4 && parsed.every((n, i) => n === legacyNames[i])));
    if (!Array.isArray(parsed) || parsed.length === 0 || isLegacy) {
      this.playerNames = ['', ''];
    } else {
      this.playerNames = parsed;
    }
    this.players = [];
    this.playerQueue = [];
    this.currentPlayer = null;
    this.nextPlayer = null;
    this.roundCycle = 1;
    this.pendingCategory = null;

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
    this.endroundCountdownInterval = null;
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
      confirmExit: document.getElementById('modal-confirm-exit'),
      gameSetup: document.getElementById('modal-game-setup')
    };

    // Elementos do Modal de Setup da Partida
    this.setupCategoryIcon = document.getElementById('setup-category-icon');
    this.setupCategoryTitle = document.getElementById('setup-category-title');
    this.setupPlayersCount = document.getElementById('setup-players-count');
    this.setupPlayersList = document.getElementById('setup-players-list');
    this.btnAddPlayer = document.getElementById('btn-add-player');
    this.btnStartGameWithPlayers = document.getElementById('btn-start-game-with-players');
    this.btnCloseSetup = document.getElementById('btn-close-setup');
    this.setupTimeButtons = document.querySelectorAll('#setup-time-options .time-btn');

    // Elementos da Tela Inicial
    this.categoriesGrid = document.getElementById('categories-grid');
    this.homeTimeBadge = document.getElementById('home-current-time-badge');

    // Elementos da Contagem Regressiva
    this.countdownNumber = document.getElementById('countdown-number');
    this.countdownPlayerTitle = document.getElementById('countdown-player-title');
    this.countdownPlayerInstruction = document.getElementById('countdown-player-instruction');

    // Elementos da Tela do Jogo (topo limpo com apenas categoria e timer)
    this.gameCategoryBadge = document.getElementById('game-category-badge');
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

    // Elementos endround countdown (tela de resultado)
    this.endroundRingProgress = document.getElementById('endround-ring-progress');
    this.endroundCountdownNum = document.getElementById('endround-countdown-num');
    this.btnSkipEndround = document.getElementById('btn-skip-endround');

    // Elementos da Tela de Fim de Jogo (Acabou o Tempo / Vitória / Placar)
    this.timesupStatusIcon = document.getElementById('timesup-status-icon');
    this.timesupTitle = document.querySelector('.timesup-title');
    this.timesupSubtitle = document.querySelector('.timesup-subtitle');
    this.timesupPlayerOutcome = document.getElementById('timesup-player-outcome');
    this.timesupPlayerSub = document.getElementById('timesup-player-sub');
    this.scoreboardList = document.getElementById('scoreboard-list');
    this.scoreboardRoundInfo = document.getElementById('scoreboard-round-info');
    this.heroNextPlayerName = document.getElementById('hero-next-player-name');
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

    // Modal de Setup de Jogo
    if (this.btnCloseSetup) {
      this.btnCloseSetup.addEventListener('click', () => this.closeModal(this.modals.gameSetup));
    }
    if (this.btnAddPlayer) {
      this.btnAddPlayer.addEventListener('click', () => this.addPlayerInput());
    }
    if (this.btnStartGameWithPlayers) {
      this.btnStartGameWithPlayers.addEventListener('click', () => this.startGameWithPlayers());
    }

    // Configurações de tempo no Modal de Setup (60s, 120s, 180s)
    if (this.setupTimeButtons) {
      this.setupTimeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          const time = parseInt(btn.dataset.time, 10);
          this.setRoundTime(time);
        });
      });
    }

    // Fechar modal ao clicar fora
    [this.modals.settings, this.modals.rules, this.modals.confirmExit, this.modals.gameSetup].forEach(modal => {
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

    // Configurações de tempo gerais (se houverem)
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

    // Pular espera na tela de sucesso (não mais utilizado, mas mantido por segurança)
    // bindAction(this.btnSuccessSkipWait, () => { ... });

    // Pular countdown de 10s na tela de resultado
    bindAction(this.btnSkipEndround, () => {
      this.skipEndroundCountdown();
    });

    // Botão mudar categoria
    bindAction(this.btnBackHome, () => {
      clearInterval(this.endroundCountdownInterval);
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
          ${category.svg || ''}
        </div>
        <div class="category-info">
          <h3 class="category-name">${category.name}</h3>
          <p class="category-desc">${category.description}</p>
        </div>
      `;

      card.addEventListener('click', () => {
        sounds.playTap();
        this.openGameSetup(category);
      });

      this.categoriesGrid.appendChild(card);
    });
  }

  // ==========================================================================
  // SETUP DA PARTIDA DA GALERA (TEMPO + NOMES DOS JOGADORES)
  // ==========================================================================

  // Abrir modal de setup da partida com a categoria escolhida
  openGameSetup(category) {
    this.pendingCategory = category;
    if (this.setupCategoryIcon) {
      this.setupCategoryIcon.style.background = category.color;
      this.setupCategoryIcon.innerHTML = category.svg || '';
    }
    if (this.setupCategoryTitle) this.setupCategoryTitle.textContent = category.name;
    this.renderSetupPlayers();
    this.updateSetupTimeButtons();
    this.openModal(this.modals.gameSetup);
  }

  // Atualiza botões ativos de tempo no modal de setup
  updateSetupTimeButtons() {
    if (this.setupTimeButtons) {
      this.setupTimeButtons.forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.time, 10) === this.settings.roundTime);
      });
    }
  }

  // Renderiza a lista de inputs de nomes dos jogadores no modal de setup
  renderSetupPlayers() {
    if (!this.setupPlayersList) return;
    this.setupPlayersList.innerHTML = '';

    if (!Array.isArray(this.playerNames) || this.playerNames.length === 0) {
      this.playerNames = ['', ''];
    }

    this.playerNames.forEach((name, idx) => {
      const row = document.createElement('div');
      row.className = 'player-input-row';

      row.innerHTML = `
        <span class="player-input-idx">#${idx + 1}</span>
        <input type="text" class="player-input-field" maxlength="25" placeholder="Nome" value="${name}">
        ${this.playerNames.length > 1 ? `<button type="button" class="btn-remove-player" title="Remover jogador" aria-label="Remover">✕</button>` : ''}
      `;

      const input = row.querySelector('.player-input-field');
      input.addEventListener('input', (e) => {
        this.playerNames[idx] = e.target.value;
        localStorage.setItem('headsup_players', JSON.stringify(this.playerNames));
      });

      const btnRemove = row.querySelector('.btn-remove-player');
      if (btnRemove) {
        btnRemove.addEventListener('click', () => {
          this.removePlayerInput(idx);
        });
      }

      this.setupPlayersList.appendChild(row);
    });

    if (this.setupPlayersCount) {
      this.setupPlayersCount.textContent = `${this.playerNames.length} jogadores`;
    }
  }

  // Adicionar um novo jogador à lista de inputs
  addPlayerInput(initialName = '') {
    this.playerNames.push(initialName.trim());
    localStorage.setItem('headsup_players', JSON.stringify(this.playerNames));
    this.renderSetupPlayers();

    // Auto-foco no novo input adicionado
    setTimeout(() => {
      const inputs = this.setupPlayersList.querySelectorAll('.player-input-field');
      if (inputs.length > 0) {
        inputs[inputs.length - 1].focus();
      }
    }, 50);
    sounds.playTap();
  }

  // Remover jogador pelo índice
  removePlayerInput(index) {
    if (this.playerNames.length <= 1) return;
    this.playerNames.splice(index, 1);
    localStorage.setItem('headsup_players', JSON.stringify(this.playerNames));
    this.renderSetupPlayers();
    sounds.playTap();
  }

  // Salvar nomes atuais digitados nos inputs
  savePlayerNamesFromInputs() {
    if (!this.setupPlayersList) return;
    const inputs = this.setupPlayersList.querySelectorAll('.player-input-field');
    const validNames = [];
    inputs.forEach((input, i) => {
      const val = input.value.trim();
      validNames.push(val || `Jogador ${i + 1}`);
    });

    this.playerNames = validNames.length > 0 ? validNames : ['Jogador 1', 'Jogador 2'];
    localStorage.setItem('headsup_players', JSON.stringify(this.playerNames));
  }

  // Iniciar partida após configurar tempo e jogadores
  startGameWithPlayers() {
    this.savePlayerNamesFromInputs();

    // Cria os objetos dos jogadores para a sessão
    this.players = this.playerNames.map((name, idx) => ({
      id: `p_${idx + 1}_${Date.now()}`,
      name: name,
      score: 0,
      roundsPlayed: 0
    }));

    this.roundCycle = 1;
    // Sorteio uniforme da fila (cada um joga uma vez por volta, como em jogo de cartas)
    this.playerQueue = this.shuffleWords([...this.players]);
    this.advancePlayerTurn();

    this.closeModal(this.modals.gameSetup);

    if (this.pendingCategory) {
      this.startNewGame(this.pendingCategory);
    }
  }

  // Avança a vez de jogar de forma estritamente uniforme (estilo roda de cartas)
  advancePlayerTurn() {
    if (!this.players || this.players.length === 0) {
      this.players = [{ id: 'p_1', name: 'Jogador 1', score: 0, roundsPlayed: 0 }];
    }

    // Se a fila da volta atual acabou, inicia uma nova volta completa com todos os jogadores
    if (!this.playerQueue || this.playerQueue.length === 0) {
      this.roundCycle++;
      const nextCycleQueue = this.shuffleWords([...this.players]);

      // Se houver mais de 1 jogador, evita que o mesmo jogador vá duas vezes seguidas na virada de volta
      if (nextCycleQueue.length > 1 && this.currentPlayer && nextCycleQueue[0].id === this.currentPlayer.id) {
        const temp = nextCycleQueue[0];
        nextCycleQueue[0] = nextCycleQueue[nextCycleQueue.length - 1];
        nextCycleQueue[nextCycleQueue.length - 1] = temp;
      }

      this.playerQueue = nextCycleQueue;
    }

    this.currentPlayer = this.playerQueue.shift();
    this.currentPlayer.roundsPlayed++;

    // Próximo jogador na fila para exibição antecipada na tela de resultado
    if (this.playerQueue.length > 0) {
      this.nextPlayer = this.playerQueue[0];
    } else {
      // Se a fila esvaziou agora, o próximo será um dos jogadores da próxima volta
      this.nextPlayer = this.players.length > 1
        ? this.players.find(p => p.id !== this.currentPlayer.id) || this.players[0]
        : this.currentPlayer;
    }
  }

  // Renderiza o placar geral da galera ordenado por pontos
  renderScoreboard() {
    if (!this.scoreboardList) return;
    this.scoreboardList.innerHTML = '';

    if (this.scoreboardRoundInfo) {
      this.scoreboardRoundInfo.textContent = `Volta ${this.roundCycle}`;
    }

    // Ordena jogadores do maior pontuador para o menor
    const sorted = [...this.players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

    sorted.forEach((player, idx) => {
      const isCurrent = this.currentPlayer && player.id === this.currentPlayer.id;
      const rankBadge = idx === 0 
        ? '<span class="rank-badge rank-1">1º</span>' 
        : idx === 1 
        ? '<span class="rank-badge rank-2">2º</span>' 
        : idx === 2 
        ? '<span class="rank-badge rank-3">3º</span>' 
        : `<span class="rank-badge rank-default">${idx + 1}º</span>`;

      const item = document.createElement('div');
      item.className = `scoreboard-item ${isCurrent ? 'current-turn' : ''}`;

      item.innerHTML = `
        <div class="scoreboard-item-left">
          <span class="scoreboard-rank">${rankBadge}</span>
          <span class="scoreboard-name">${player.name}</span>
          ${isCurrent ? '<span class="scoreboard-badge-turn">Acabou de jogar</span>' : ''}
        </div>
        <div class="scoreboard-score">
          <strong>${player.score}</strong> <small>${player.score === 1 ? 'pt' : 'pts'}</small>
        </div>
      `;

      this.scoreboardList.appendChild(item);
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

    if (this.setupTimeButtons) {
      this.setupTimeButtons.forEach(btn => {
        const isActive = parseInt(btn.dataset.time, 10) === this.settings.roundTime;
        btn.classList.toggle('active', isActive);
      });
    }

    if (this.homeTimeBadge) {
      this.homeTimeBadge.textContent = `${this.settings.roundTime}s`;
    }
  }

  // Configura o tempo da rodada (60s, 120s, 180s)
  setRoundTime(seconds) {
    this.settings.roundTime = seconds;
    localStorage.setItem('headsup_round_time', seconds);
    this.timeButtons.forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.time, 10) === seconds);
    });
    if (this.setupTimeButtons) {
      this.setupTimeButtons.forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.time, 10) === seconds);
      });
    }
    if (this.homeTimeBadge) {
      this.homeTimeBadge.textContent = `${seconds}s`;
    }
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

  // Inicia uma nova sessão de jogo com a categoria escolhida
  startNewGame(category) {
    this.currentCategory = category;
    this.score = 0;
    this.usedWords = new Set();
    this.correctWords = [];
    this.skippedWords = [];
    this.wordsQueue = this.shuffleWords(category.words);
    this.startCountdown(category);
  }

  // Iniciar a Contagem Regressiva 5, 4, 3, 2, 1, JÁ!
  startCountdown(category) {
    this.currentCategory = category;
    clearInterval(this.countdownInterval);
    clearInterval(this.endroundCountdownInterval);
    this.showScreen('countdown');

    // Liga o Screen Wake Lock já na contagem
    this.enableKeepScreenAlive();

    // Garante que haja um jogador ativo
    if (!this.currentPlayer) {
      if (this.players && this.players.length > 0) {
        this.advancePlayerTurn();
      } else {
        this.players = [{ id: 'p_1', name: 'Jogador 1', score: 0, roundsPlayed: 0 }];
        this.currentPlayer = this.players[0];
      }
    }

    // Atualiza anúncio de quem é a vez de jogar
    if (this.currentPlayer) {
      if (this.countdownPlayerTitle) {
        this.countdownPlayerTitle.textContent = `Vez de ${this.currentPlayer.name}`;
      }
      if (this.countdownPlayerInstruction) {
        this.countdownPlayerInstruction.textContent = 'Coloque o telefone na testa!';
      }
    }

    let count = 5;
    this.countdownNumber.textContent = count;
    sounds.playCountdownTick();
    this.vibrate(60);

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

  // Iniciar a Rodada de Jogo (palavra atual)
  startRound() {
    this.timeRemaining = this.settings.roundTime;
    this.isTimerPaused = false;
    this.resetTapCounter();

    // Garante que a tela continue ligada sem apagar
    this.enableKeepScreenAlive();

    // Topo limpo do jogo: APENAS Categoria e Cronômetro (sem excesso de informações)
    if (this.gameCategoryBadge) {
      this.gameCategoryBadge.innerHTML = `${this.currentCategory.svg || ''} <span>${this.currentCategory.name}</span>`;
    }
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
    if (this.currentPlayer) {
      this.currentPlayer.score++;
    }
    if (this.gameScoreDisplay) {
      this.gameScoreDisplay.textContent = this.currentPlayer ? this.currentPlayer.score : this.score;
    }

    // Som de acerto, vibração e confetes
    sounds.playCorrect();
    this.vibrate([100, 60, 150]);
    if (confetti) confetti.burst(75);

    // Finaliza a rodada com vitória e vai direto para a tela de resultado (10s com opção de pular)
    this.endRound('WIN');
  }

  // Pular palavra (troca a palavra e reseta o cronômetro para não deixar na desvantagem)
  skipWord() {
    if (!this.isPlaying()) return;

    sounds.playSkip();
    this.vibrate(80);
    this.skippedWords.push(this.currentWord);

    // RESET DO CRONÔMETRO DA RODADA:
    this.timeRemaining = this.settings.roundTime;
    this.updateTimerDisplay();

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
        this.endRound('TIMEOUT');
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
  // FIM DA RODADA (GANHANDO OU PERDENDO -> TELA DE RESULTADO 10s)
  // ==========================================================================
  endRound(outcome = 'TIMEOUT') {
    clearInterval(this.timerInterval);
    clearInterval(this.countdownInterval);
    clearInterval(this.successCountdownInterval);
    clearInterval(this.endroundCountdownInterval);

    // Libera o Wake Lock quando a rodada termina
    this.disableKeepScreenAlive();

    const isWin = outcome === 'WIN';

    if (isWin) {
      sounds.playCorrect();
      this.vibrate([100, 60, 150]);
      if (confetti) confetti.burst(75);
    } else {
      sounds.playTimesUp();
      this.vibrate([200, 100, 200]);
    }

    // Configura o cabeçalho para Vitória ou Tempo Esgotado
    const playerName = this.currentPlayer ? this.currentPlayer.name : 'Jogador';

    if (this.timesupStatusIcon) {
      if (isWin) {
        this.timesupStatusIcon.className = 'timesup-status-badge';
        this.timesupStatusIcon.innerHTML = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
      } else {
        this.timesupStatusIcon.className = 'timesup-status-badge timeout';
        this.timesupStatusIcon.innerHTML = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
      }
    }
    if (this.timesupTitle) {
      this.timesupTitle.textContent = isWin ? `${playerName} Acertou!` : 'Tempo Esgotado!';
      this.timesupTitle.style.color = isWin ? 'var(--green)' : 'var(--text)';
    }
    if (this.timesupSubtitle) {
      this.timesupSubtitle.innerHTML = isWin
        ? `Mandou muito bem! Palavra: <strong style="color:var(--text);font-size:1.05em">${this.currentWord}</strong>`
        : `A rodada de ${playerName} acabou! A palavra era: <strong style="color:var(--text);font-size:1.05em">${this.currentWord}</strong>`;
    }

    // Atualiza Placar Geral dos Jogadores
    this.renderScoreboard();

    // Atualiza botão grande de pular contagem com o próximo jogador
    if (this.heroNextPlayerName && this.nextPlayer) {
      this.heroNextPlayerName.textContent = `Vez de ${this.nextPlayer.name}`;
    }

    // Preenche dados do resumo
    if (this.finalScoreNumber) {
      this.finalScoreNumber.textContent = this.currentPlayer ? this.currentPlayer.score : this.score;
    }
    if (this.finalCategoryName) {
      this.finalCategoryName.textContent = this.currentCategory ? this.currentCategory.name : '-';
    }
    if (this.finalTimeUsed) {
      this.finalTimeUsed.textContent = `${this.settings.roundTime}s`;
    }
    if (this.finalSkippedCount) {
      this.finalSkippedCount.textContent = this.skippedWords.length;
    }

    // Renderiza tags das palavras acertadas
    if (this.wordsRecapList) {
      this.wordsRecapList.innerHTML = '';
      if (this.correctWords.length > 0) {
        this.correctWords.forEach(word => {
          const tag = document.createElement('span');
          tag.className = 'word-tag-correct';
          tag.textContent = `✓ ${word}`;
          this.wordsRecapList.appendChild(tag);
        });
      } else {
        this.wordsRecapList.innerHTML = '<span class="words-tags-empty">Nenhuma palavra acertada ainda. Continue tentando!</span>';
      }
    }

    this.showScreen('timesup');

    // Inicia o countdown de 10s para a próxima rodada da mesma categoria
    this.startEndroundCountdown(10);
  }

  // Countdown de 10s na tela de resultado — ao acabar, vai pra 5-4-3-2-1 da mesma categoria
  startEndroundCountdown(seconds) {
    clearInterval(this.endroundCountdownInterval);

    const CIRCUMFERENCE = 119.4;
    let remaining = seconds;

    const update = (rem) => {
      if (this.endroundCountdownNum) this.endroundCountdownNum.textContent = rem;
      const heroLabel = document.getElementById('hero-countdown-label');
      if (heroLabel) heroLabel.textContent = `${rem}s`;
      if (this.endroundRingProgress) {
        const offset = CIRCUMFERENCE * (1 - rem / seconds);
        this.endroundRingProgress.style.strokeDashoffset = offset;
      }
    };

    // Reset visual imediato
    if (this.endroundRingProgress) {
      this.endroundRingProgress.style.transition = 'none';
      this.endroundRingProgress.style.strokeDashoffset = 0;
      void this.endroundRingProgress.getBoundingClientRect();
      this.endroundRingProgress.style.transition = 'stroke-dashoffset 1s linear';
    }
    update(remaining);

    this.endroundCountdownInterval = setInterval(() => {
      remaining--;
      update(remaining);
      if (remaining <= 0) {
        clearInterval(this.endroundCountdownInterval);
        this.launchNextRound();
      }
    }, 1000);
  }

  // Pular o countdown de 10s — vai direto pro 5-4-3-2-1
  skipEndroundCountdown() {
    clearInterval(this.endroundCountdownInterval);
    this.launchNextRound();
  }

  // Inicia nova rodada da mesma categoria avançando para o próximo jogador da roda
  launchNextRound() {
    clearInterval(this.endroundCountdownInterval);
    if (this.currentCategory) {
      this.advancePlayerTurn();
      this.startCountdown(this.currentCategory);
    } else {
      this.showScreen('home');
    }
  }
}

// Inicializa a aplicação assim que o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  window.gameApp = new HeadsUpGame();
});
