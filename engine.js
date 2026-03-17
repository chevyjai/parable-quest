// Parable Quest — Game Engine
// Canvas rendering, player movement, NPC interaction, dialogue system

const Engine = {
  canvas: null,
  ctx: null,
  state: null,
  keys: {},
  lastMove: 0,
  moveDelay: 150, // ms between grid moves
  animFrame: 0,
  animTimer: 0,
  currentMap: null,
  npcs: [],
  dialogueActive: false,
  dialogueQueue: [],
  dialogueIndex: 0,
  choicesActive: false,
  currentChoices: null,
  onDialogueComplete: null,
  exitUnlocked: false,
  transitioning: false,
  transitionAlpha: 0,
  transitionTarget: null,
  gamePhase: 'title', // title, playing, ending, reflection
  seasonChoiceMade: {},
  interactPrompt: false,
  interactNpc: null,

  init() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = MAP_COLS * TILE_SIZE;
    this.canvas.height = MAP_ROWS * TILE_SIZE;

    // Disable image smoothing for pixel art
    this.ctx.imageSmoothingEnabled = false;

    this.bindEvents();
    this.gamePhase = 'title';
    this.drawTitle();
  },

  bindEvents() {
    document.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      if (this.gamePhase === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (this.dialogueActive && !this.choicesActive) {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ') {
          e.preventDefault();
          this.advanceDialogue();
        }
        return;
      }

      if (this.choicesActive) {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          this.selectedChoice = Math.max(0, this.selectedChoice - 1);
          this.renderChoicesUI();
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          this.selectedChoice = Math.min(this.currentChoices.length - 1, this.selectedChoice + 1);
          this.renderChoicesUI();
        }
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          this.selectChoice();
        }
        return;
      }

      // Interact with NPC
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
        if (this.interactNpc && !this.dialogueActive) {
          e.preventDefault();
          this.talkToNpc(this.interactNpc);
        }
      }
    });

    document.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Mobile touch controls
    document.getElementById('btn-up').addEventListener('touchstart', (e) => { e.preventDefault(); this.mobileMove('up'); });
    document.getElementById('btn-down').addEventListener('touchstart', (e) => { e.preventDefault(); this.mobileMove('down'); });
    document.getElementById('btn-left').addEventListener('touchstart', (e) => { e.preventDefault(); this.mobileMove('left'); });
    document.getElementById('btn-right').addEventListener('touchstart', (e) => { e.preventDefault(); this.mobileMove('right'); });
    document.getElementById('btn-action').addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.gamePhase === 'title') { this.startGame(); return; }
      if (this.dialogueActive && !this.choicesActive) { this.advanceDialogue(); return; }
      if (this.choicesActive) { this.selectChoice(); return; }
      if (this.interactNpc) { this.talkToNpc(this.interactNpc); }
    });
    document.getElementById('btn-choice-up').addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.choicesActive) {
        this.selectedChoice = Math.max(0, this.selectedChoice - 1);
        this.renderChoicesUI();
      }
    });
    document.getElementById('btn-choice-down').addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.choicesActive) {
        this.selectedChoice = Math.min(this.currentChoices.length - 1, this.selectedChoice + 1);
        this.renderChoicesUI();
      }
    });
  },

  mobileMove(dir) {
    if (this.dialogueActive || this.choicesActive || this.transitioning) return;
    const dirMap = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
    this.forceMoveDir = dir;
    setTimeout(() => { this.forceMoveDir = null; }, 200);
  },

  startGame() {
    this.state = {
      talents: 5,
      faith: 0,
      impact: 0,
      player: { x: 0, y: 0, facing: 'down' },
      currentSeason: 0,
      history: []
    };
    this.seasonChoiceMade = {};
    this.gamePhase = 'playing';
    this.loadMap('intro');
    this.updateStatsUI();
    document.getElementById('stats-bar').classList.remove('hidden');
    document.getElementById('mobile-controls').classList.remove('hidden');
    this.gameLoop();
  },

  // --- MAP SYSTEM ---

  loadMap(mapId) {
    const map = MAPS[mapId];
    if (!map) return;

    this.currentMap = { ...map, id: mapId };
    this.state.player.x = map.playerStart.x;
    this.state.player.y = map.playerStart.y;
    this.state.player.facing = 'down';
    this.exitUnlocked = !map.unlockExit;
    this.npcs = map.npcs ? map.npcs.map(n => ({ ...n })) : [];

    // Remove NPCs that have already been talked to (choice made)
    if (this.seasonChoiceMade[mapId]) {
      this.npcs = this.npcs.filter(n => !n.dialogue.startsWith('season'));
    }

    // Update location name
    document.getElementById('location-name').textContent = map.name;

    this.transitioning = false;
    this.transitionAlpha = 1; // fade in
  },

  // --- GAME LOOP ---

  gameLoop() {
    if (this.gamePhase !== 'playing') return;

    this.update();
    this.render();
    requestAnimationFrame(() => this.gameLoop());
  },

  update() {
    const now = Date.now();
    this.animTimer++;
    if (this.animTimer % 30 === 0) this.animFrame++;

    // Handle fade transitions
    if (this.transitionAlpha > 0 && !this.transitioning) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - 0.05);
    }
    if (this.transitioning) {
      this.transitionAlpha = Math.min(1, this.transitionAlpha + 0.05);
      if (this.transitionAlpha >= 1 && this.transitionTarget) {
        this.loadMap(this.transitionTarget);
        this.transitionTarget = null;
      }
      return;
    }

    if (this.dialogueActive || this.choicesActive) return;

    // Player movement
    if (now - this.lastMove > this.moveDelay) {
      let dx = 0, dy = 0;
      let moved = false;

      if (this.keys['ArrowUp'] || this.keys['KeyW'] || this.forceMoveDir === 'up') {
        dy = -1; this.state.player.facing = 'up'; moved = true;
      } else if (this.keys['ArrowDown'] || this.keys['KeyS'] || this.forceMoveDir === 'down') {
        dy = 1; this.state.player.facing = 'down'; moved = true;
      } else if (this.keys['ArrowLeft'] || this.keys['KeyA'] || this.forceMoveDir === 'left') {
        dx = -1; this.state.player.facing = 'left'; moved = true;
      } else if (this.keys['ArrowRight'] || this.keys['KeyD'] || this.forceMoveDir === 'right') {
        dx = 1; this.state.player.facing = 'right'; moved = true;
      }

      if (moved) {
        const nx = this.state.player.x + dx;
        const ny = this.state.player.y + dy;

        if (this.canWalk(nx, ny)) {
          this.state.player.x = nx;
          this.state.player.y = ny;
          this.lastMove = now;

          // Check exit tile
          this.checkExit();
        }
      }
    }

    // Check for nearby NPCs (interaction prompt)
    this.checkNearbyNpc();
  },

  canWalk(x, y) {
    if (x < 0 || x >= MAP_COLS || y < 0 || y >= MAP_ROWS) return false;
    const tile = this.currentMap.tiles[y][x];
    if (!WALKABLE.includes(tile)) return false;
    // Check NPC collision
    for (const npc of this.npcs) {
      if (npc.x === x && npc.y === y) return false;
    }
    return true;
  },

  checkNearbyNpc() {
    const p = this.state.player;
    const facing = p.facing;
    let checkX = p.x, checkY = p.y;

    if (facing === 'up') checkY--;
    if (facing === 'down') checkY++;
    if (facing === 'left') checkX--;
    if (facing === 'right') checkX++;

    this.interactNpc = null;
    this.interactPrompt = false;

    for (const npc of this.npcs) {
      if (npc.x === checkX && npc.y === checkY) {
        this.interactNpc = npc;
        this.interactPrompt = true;
        break;
      }
    }
  },

  checkExit() {
    const exit = this.currentMap.exitTile;
    if (!exit) return;
    if (this.state.player.x === exit.x && this.state.player.y === exit.y) {
      if (this.exitUnlocked) {
        this.transitionTo(exit.to);
      }
    }
  },

  transitionTo(mapId) {
    if (this.transitioning) return;
    this.transitioning = true;
    this.transitionTarget = mapId;

    // If going to finale, check ending
    if (mapId === 'finale') {
      // Will load finale map, master NPC dialogue will trigger ending
    }
  },

  // --- NPC INTERACTION ---

  talkToNpc(npc) {
    const dialogueData = DIALOGUES[npc.dialogue];
    if (!dialogueData) return;

    // Face NPC toward player
    const p = this.state.player;
    if (p.x < npc.x) npc.facing = 'left';
    else if (p.x > npc.x) npc.facing = 'right';
    else if (p.y < npc.y) npc.facing = 'up';
    else npc.facing = 'down';

    this.playDialogue(dialogueData.lines, () => {
      if (dialogueData.choices) {
        this.showChoices(dialogueData.choices, npc);
      } else if (dialogueData.onComplete) {
        dialogueData.onComplete();
      }
    });
  },

  // --- DIALOGUE SYSTEM ---

  playDialogue(lines, onComplete) {
    this.dialogueQueue = lines;
    this.dialogueIndex = 0;
    this.dialogueActive = true;
    this.onDialogueComplete = onComplete;
    this.renderDialogueLine();
    document.getElementById('dialogue-overlay').classList.remove('hidden');
  },

  advanceDialogue() {
    this.dialogueIndex++;
    if (this.dialogueIndex >= this.dialogueQueue.length) {
      this.dialogueActive = false;
      document.getElementById('dialogue-overlay').classList.add('hidden');
      if (this.onDialogueComplete) this.onDialogueComplete();
    } else {
      this.renderDialogueLine();
    }
  },

  renderDialogueLine() {
    const line = this.dialogueQueue[this.dialogueIndex];
    const char = CHARACTERS[line.char];
    const nameEl = document.getElementById('dialogue-name');
    const textEl = document.getElementById('dialogue-text');

    nameEl.textContent = char.name;
    nameEl.style.color = char.color;

    // Typewriter
    textEl.textContent = '';
    let i = 0;
    clearInterval(this.typeInterval);
    this.typeInterval = setInterval(() => {
      if (i < line.text.length) {
        textEl.textContent += line.text[i];
        i++;
      } else {
        clearInterval(this.typeInterval);
      }
    }, 18);
  },

  // --- CHOICES SYSTEM ---

  showChoices(choices, npc) {
    // Filter choices based on talent requirements
    this.currentChoices = choices.map(c => {
      const disabled = c.requiresMinTalents && this.state.talents < c.requiresMinTalents;
      return { ...c, disabled };
    });
    this.selectedChoice = 0;
    this.choicesActive = true;
    this.choiceNpc = npc;
    this.renderChoicesUI();
    document.getElementById('choices-overlay').classList.remove('hidden');
  },

  renderChoicesUI() {
    const container = document.getElementById('choices-list');
    container.innerHTML = '';

    this.currentChoices.forEach((choice, i) => {
      const div = document.createElement('div');
      div.className = 'choice-item' + (i === this.selectedChoice ? ' selected' : '') + (choice.disabled ? ' disabled' : '');
      div.innerHTML = `<span class="choice-arrow">${i === this.selectedChoice ? '▶' : ' '}</span>
        <span class="choice-text">${choice.text}</span>
        <span class="choice-hint">${choice.disabled ? 'Not enough gold' : choice.hint}</span>`;

      div.addEventListener('click', () => {
        if (!choice.disabled) {
          this.selectedChoice = i;
          this.renderChoicesUI();
          this.selectChoice();
        }
      });

      container.appendChild(div);
    });
  },

  selectChoice() {
    const choice = this.currentChoices[this.selectedChoice];
    if (!choice || choice.disabled) return;

    // Apply effects
    this.state.talents += choice.effects.talents;
    this.state.faith += choice.effects.faith;
    this.state.impact += choice.effects.impact;
    this.state.talents = Math.max(0, this.state.talents);
    this.state.history.push(choice.id);

    this.updateStatsUI();

    // Mark season choice made
    this.seasonChoiceMade[this.currentMap.id] = true;
    this.exitUnlocked = true;

    // Hide choices
    this.choicesActive = false;
    document.getElementById('choices-overlay').classList.add('hidden');

    // Remove NPC from map after interaction
    if (this.choiceNpc) {
      this.npcs = this.npcs.filter(n => n.id !== this.choiceNpc.id);
    }

    // Play outcome dialogue
    if (choice.outcome) {
      this.playDialogue(choice.outcome, () => {
        // Check if this was season 5 — trigger finale
        if (this.currentMap.id === 'season5') {
          this.transitionTo('finale');
        }
      });
    }
  },

  // --- ENDING SYSTEM ---

  showEnding(endingData) {
    this.gamePhase = 'ending';
    this.currentEnding = endingData;
    document.getElementById('ending-title').textContent = endingData.title;
    document.getElementById('ending-stats').innerHTML = `
      <div class="final-stat"><span class="pixel-icon gold">◆</span> Talents: ${this.state.talents}</div>
      <div class="final-stat"><span class="pixel-icon faith">✚</span> Faith: ${this.state.faith}</div>
      <div class="final-stat"><span class="pixel-icon impact">♥</span> Impact: ${this.state.impact}</div>
    `;
    document.getElementById('ending-screen').classList.remove('hidden');
    document.getElementById('ending-screen').classList.add('active');
    document.getElementById('stats-bar').classList.add('hidden');
    document.getElementById('mobile-controls').classList.add('hidden');
    this.canvas.style.display = 'none';
    document.getElementById('location-bar').classList.add('hidden');
  },

  calculateEnding() {
    const s = this.state;
    for (const ending of STORY.endings) {
      if (ending.check(s)) return ending;
    }
    return STORY.endings[STORY.endings.length - 1];
  },

  showReflection() {
    const ending = this.currentEnding;
    document.getElementById('reflection-scripture').textContent = ending.reflection.scripture;
    document.getElementById('reflection-thought').textContent = ending.reflection.thought;
    document.getElementById('ending-screen').classList.add('hidden');
    document.getElementById('reflection-screen').classList.remove('hidden');
    document.getElementById('reflection-screen').classList.add('active');
  },

  resetToTitle() {
    this.state = null;
    this.currentEnding = null;
    this.gamePhase = 'title';
    document.getElementById('ending-screen').classList.add('hidden');
    document.getElementById('reflection-screen').classList.add('hidden');
    document.getElementById('stats-bar').classList.add('hidden');
    document.getElementById('mobile-controls').classList.add('hidden');
    document.getElementById('location-bar').classList.add('hidden');
    document.getElementById('dialogue-overlay').classList.add('hidden');
    document.getElementById('choices-overlay').classList.add('hidden');
    this.canvas.style.display = 'block';
    this.drawTitle();
  },

  // --- RENDERING ---

  render() {
    const ctx = this.ctx;
    const map = this.currentMap;
    if (!map) return;

    // Draw tiles
    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        const tile = map.tiles[y][x];
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        // Base color
        ctx.fillStyle = TILE_COLORS[tile] || '#333';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // Detail overlay
        if (TILE_DETAILS[tile]) {
          TILE_DETAILS[tile](ctx, px, py);
        }
      }
    }

    // Draw exit indicator
    if (this.exitUnlocked && map.exitTile) {
      const ex = map.exitTile;
      ctx.fillStyle = this.animFrame % 2 === 0 ? 'rgba(240, 192, 64, 0.4)' : 'rgba(240, 192, 64, 0.2)';
      ctx.fillRect(ex.x * TILE_SIZE, ex.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#f0c040';
      ctx.font = '10px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.fillText('▼', ex.x * TILE_SIZE + 16, ex.y * TILE_SIZE + 20);
    }

    // Draw NPCs
    for (const npc of this.npcs) {
      this.drawCharacter(npc.x, npc.y, NPC_SPRITES[npc.sprite], npc.facing, false);
    }

    // Draw player
    this.drawCharacter(
      this.state.player.x, this.state.player.y,
      { body: '#2563eb', head: '#f0c8a0', accent: '#60a5fa', icon: '' },
      this.state.player.facing, true
    );

    // Draw interact prompt
    if (this.interactPrompt && !this.dialogueActive) {
      const npc = this.interactNpc;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      const promptX = npc.x * TILE_SIZE - 20;
      const promptY = npc.y * TILE_SIZE - 16;
      ctx.fillRect(promptX, promptY, 72, 18);
      ctx.fillStyle = '#f0c040';
      ctx.font = '8px "Press Start 2P"';
      ctx.textAlign = 'center';
      ctx.fillText('[Z] Talk', npc.x * TILE_SIZE + 16, promptY + 13);
    }

    // Draw transition overlay
    if (this.transitionAlpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${this.transitionAlpha})`;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  },

  drawCharacter(x, y, sprite, facing, isPlayer) {
    const ctx = this.ctx;
    const px = x * TILE_SIZE;
    const py = y * TILE_SIZE;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(px + 4, py + 26, 24, 6);

    // Body
    ctx.fillStyle = sprite.body;
    ctx.fillRect(px + 8, py + 14, 16, 14);

    // Head
    ctx.fillStyle = sprite.head;
    ctx.fillRect(px + 10, py + 4, 12, 12);

    // Hair/hat accent
    ctx.fillStyle = sprite.accent;
    ctx.fillRect(px + 10, py + 2, 12, 4);

    // Eyes based on facing
    ctx.fillStyle = '#1a1a2e';
    if (facing === 'down') {
      ctx.fillRect(px + 12, py + 9, 3, 3);
      ctx.fillRect(px + 18, py + 9, 3, 3);
    } else if (facing === 'up') {
      // No eyes visible from behind
    } else if (facing === 'left') {
      ctx.fillRect(px + 11, py + 9, 3, 3);
    } else {
      ctx.fillRect(px + 18, py + 9, 3, 3);
    }

    // Legs
    ctx.fillStyle = sprite.body;
    ctx.fillRect(px + 10, py + 28, 5, 4);
    ctx.fillRect(px + 17, py + 28, 5, 4);

    // Player highlight
    if (isPlayer) {
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 6, py + 1, 20, 31);
    }
  },

  drawTitle() {
    const ctx = this.ctx;
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Stars
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 97 + 33) % this.canvas.width;
      const sy = (i * 61 + 17) % this.canvas.height;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Title
    ctx.fillStyle = '#f0c040';
    ctx.font = '28px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('PARABLE', this.canvas.width / 2, 140);
    ctx.fillText('QUEST', this.canvas.width / 2, 180);

    // Subtitle
    ctx.fillStyle = '#fef3c7';
    ctx.font = '10px "Press Start 2P"';
    ctx.fillText('THE PARABLE OF THE TALENTS', this.canvas.width / 2, 220);

    // Coins
    ctx.fillStyle = '#f0c040';
    ctx.font = '24px "Press Start 2P"';
    const coinY = 260;
    for (let i = 0; i < 5; i++) {
      ctx.fillText('◆', this.canvas.width / 2 - 64 + i * 32, coinY);
    }

    // Prompt
    ctx.fillStyle = this.animFrame % 2 === 0 ? '#f0c040' : '#c89030';
    ctx.font = '12px "Press Start 2P"';
    ctx.fillText('PRESS ENTER TO START', this.canvas.width / 2, 340);

    // Credit
    ctx.fillStyle = '#6b7280';
    ctx.font = '8px "Press Start 2P"';
    ctx.fillText('Matthew 25:14-30', this.canvas.width / 2, 400);
    ctx.fillText('Arrow Keys to Move  |  Z to Interact', this.canvas.width / 2, 420);

    // Animate title screen
    if (this.gamePhase === 'title') {
      requestAnimationFrame(() => {
        this.animTimer++;
        if (this.animTimer % 30 === 0) this.animFrame++;
        this.drawTitle();
      });
    }
  },

  // --- UI ---

  updateStatsUI() {
    document.getElementById('stat-talents').textContent = this.state.talents;
    document.getElementById('stat-faith').textContent = this.state.faith;
    document.getElementById('stat-impact').textContent = this.state.impact;
  }
};

document.addEventListener('DOMContentLoaded', () => Engine.init());
