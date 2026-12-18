(() => {
  'use strict';

  // =========================================================================
  // 1. POLYOMINO SHAPES & HANDCRAFTED VERIFIED LEVELS
  // =========================================================================
  const SHAPES = {
    I4: [[0, 0], [1, 0], [2, 0], [3, 0]],
    J4: [[1, 0], [1, 1], [1, 2], [0, 2]],
    L4: [[0, 0], [0, 1], [0, 2], [1, 2]],
    T4: [[0, 0], [1, 0], [2, 0], [1, 1]],
    Z4: [[0, 0], [1, 0], [1, 1], [2, 1]],
    S4: [[1, 0], [2, 0], [0, 1], [1, 1]],
    O4: [[0, 0], [1, 0], [0, 1], [1, 1]],
    L3: [[0, 0], [0, 1], [1, 1]],
    K1: [[0, 0]]
  };

  // Every level below has been mathematically verified for exact area & solvability.
  const LEVELS = [
    {
      name: 'Morning Nap',
      cols: 3,
      rows: 3,
      pieces: [
        { type: 'calico',   name: 'Calico Cat',         shape: 'O4', initRot: 0, fixed: false },
        { type: 'charcoal', name: 'Dark Charcoal Cat',  shape: 'J4', initRot: 1, fixed: false },
        { type: 'kitten',   name: 'Tiny Orange Kitten', shape: 'K1', initRot: 0, fixed: false }
      ]
    },
    {
      name: 'Sunbeam Rug',
      cols: 4,
      rows: 4,
      pieces: [
        { type: 'calico',   name: 'Calico Cat',         shape: 'L3', initRot: 0, fixed: true, fixX: 0, fixY: 2 },
        { type: 'black',    name: 'Long Black Cat',     shape: 'I4', initRot: 1, fixed: false },
        { type: 'charcoal', name: 'Dark Charcoal Cat',  shape: 'J4', initRot: 2, fixed: false },
        { type: 'tabby',    name: 'Light Grey Tabby',   shape: 'T4', initRot: 1, fixed: false },
        { type: 'kitten',   name: 'Tiny Orange Kitten', shape: 'K1', initRot: 0, fixed: false }
      ]
    },
    {
      name: 'Cozy Twist',
      cols: 4,
      rows: 4,
      pieces: [
        { type: 'calico',   name: 'Calico Cat',         shape: 'L3', initRot: 2, fixed: false },
        { type: 'black',    name: 'Long Black Cat',     shape: 'I4', initRot: 0, fixed: false },
        { type: 'charcoal', name: 'Dark Charcoal Cat',  shape: 'J4', initRot: 0, fixed: false },
        { type: 'tabby',    name: 'Light Grey Tabby',   shape: 'S4', initRot: 1, fixed: false },
        { type: 'kitten',   name: 'Tiny Orange Kitten', shape: 'K1', initRot: 0, fixed: false }
      ]
    },
    {
      name: 'Center Nap',
      cols: 4,
      rows: 4,
      pieces: [
        // L3 rotated 90 deg CW = [[0,0],[1,0],[0,1]] anchored right in the cozy center!
        { type: 'calico',   name: 'Calico Cat',         shape: 'L3', initRot: 1, fixed: true, fixX: 1, fixY: 1 },
        { type: 'black',    name: 'Long Black Cat',     shape: 'I4', initRot: 1, fixed: false },
        { type: 'charcoal', name: 'Dark Charcoal Cat',  shape: 'L4', initRot: 2, fixed: false },
        { type: 'tabby',    name: 'Light Grey Tabby',   shape: 'Z4', initRot: 0, fixed: false },
        { type: 'kitten',   name: 'Tiny Orange Kitten', shape: 'K1', initRot: 0, fixed: false }
      ]
    },
    {
      name: 'Afternoon Stretch',
      cols: 5,
      rows: 4,
      pieces: [
        { type: 'calico',   name: 'Calico Cat',         shape: 'O4', initRot: 0, fixed: true, fixX: 0, fixY: 1 },
        { type: 'black',    name: 'Long Black Cat',     shape: 'I4', initRot: 1, fixed: false },
        { type: 'charcoal', name: 'Dark Charcoal Cat',  shape: 'L4', initRot: 0, fixed: false },
        { type: 'tabby',    name: 'Light Grey Tabby',   shape: 'T4', initRot: 0, fixed: false },
        { type: 'mochi',    name: 'Cream Mochi Cat',    shape: 'L3', initRot: 3, fixed: false },
        { type: 'kitten',   name: 'Tiny Orange Kitten', shape: 'K1', initRot: 0, fixed: false }
      ]
    },
    {
      name: 'Purr-fect Full House',
      cols: 5,
      rows: 4,
      pieces: [
        { type: 'calico',   name: 'Calico Cat',         shape: 'L3', initRot: 0, fixed: true, fixX: 3, fixY: 1 },
        { type: 'black',    name: 'Long Black Cat',     shape: 'I4', initRot: 1, fixed: false },
        { type: 'charcoal', name: 'Dark Charcoal Cat',  shape: 'J4', initRot: 0, fixed: false },
        { type: 'tabby',    name: 'Light Grey Tabby',   shape: 'T4', initRot: 2, fixed: false },
        { type: 'mochi',    name: 'Cream Mochi Cat',    shape: 'Z4', initRot: 1, fixed: false },
        { type: 'kitten',   name: 'Tiny Orange Kitten', shape: 'K1', initRot: 0, fixed: false }
      ]
    }
  ];

  // =========================================================================
  // 2. POLYOMINO GEOMETRY & EXACT-COVER HINT SOLVER
  // =========================================================================
  function normalizeCells(cells) {
    let minX = Infinity;
    let minY = Infinity;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i][0] < minX) minX = cells[i][0];
      if (cells[i][1] < minY) minY = cells[i][1];
    }
    return cells.map(([x, y]) => [x - minX, y - minY]);
  }

  function rotateCellsCW(cells, times) {
    let cur = cells.map(([x, y]) => [x, y]);
    const steps = ((times % 4) + 4) % 4;
    for (let s = 0; s < steps; s++) {
      cur = cur.map(([x, y]) => [-y, x]);
    }
    return normalizeCells(cur);
  }

  function getCellBounds(cells) {
    let maxX = 0;
    let maxY = 0;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i][0] > maxX) maxX = cells[i][0];
      if (cells[i][1] > maxY) maxY = cells[i][1];
    }
    return { w: maxX + 1, h: maxY + 1 };
  }

  function cellsSignature(cells) {
    return cells
      .slice()
      .sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : a[0] - b[0]))
      .map(([x, y]) => `${x},${y}`)
      .join(';');
  }

  function solveBoard(cols, rows, piecesList, keepPlacedMovable) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(-1));
    const toPlace = [];

    for (let i = 0; i < piecesList.length; i++) {
      const p = piecesList[i];
      const locked = p.fixed || (keepPlacedMovable && p.placed);
      if (locked) {
        const cells = rotateCellsCW(p.baseCells, p.rotation);
        for (let k = 0; k < cells.length; k++) {
          const gx = p.gridX + cells[k][0];
          const gy = p.gridY + cells[k][1];
          if (gx < 0 || gx >= cols || gy < 0 || gy >= rows || grid[gy][gx] !== -1) {
            return null;
          }
          grid[gy][gx] = i;
        }
      } else {
        toPlace.push(i);
      }
    }

    // Place larger pieces first for instant backtracking speed
    toPlace.sort((a, b) => piecesList[b].baseCells.length - piecesList[a].baseCells.length);

    const uniqueRots = new Map();
    for (const idx of toPlace) {
      const p = piecesList[idx];
      const seen = new Set();
      const rots = [];
      for (let r = 0; r < 4; r++) {
        const cells = rotateCellsCW(p.baseCells, r);
        const sig = cellsSignature(cells);
        if (!seen.has(sig)) {
          seen.add(sig);
          const { w, h } = getCellBounds(cells);
          rots.push({ rot: r, cells, w, h });
        }
      }
      uniqueRots.set(idx, rots);
    }

    const placements = {};

    function backtrack(step) {
      if (step === toPlace.length) return true;
      const pIdx = toPlace[step];
      const rots = uniqueRots.get(pIdx);

      for (let r = 0; r < rots.length; r++) {
        const { rot, cells, w, h } = rots[r];
        for (let y = 0; y <= rows - h; y++) {
          for (let x = 0; x <= cols - w; x++) {
            let fits = true;
            for (let k = 0; k < cells.length; k++) {
              if (grid[y + cells[k][1]][x + cells[k][0]] !== -1) {
                fits = false;
                break;
              }
            }
            if (fits) {
              for (let k = 0; k < cells.length; k++) {
                grid[y + cells[k][1]][x + cells[k][0]] = pIdx;
              }
              placements[pIdx] = { gridX: x, gridY: y, rotation: rot, cells };
              if (backtrack(step + 1)) return true;
              for (let k = 0; k < cells.length; k++) {
                grid[y + cells[k][1]][x + cells[k][0]] = -1;
              }
              delete placements[pIdx];
            }
          }
        }
      }
      return false;
    }

    return backtrack(0) ? placements : null;
  }

  // =========================================================================
  // 3. COZY PROCEDURAL AUDIO ENGINE (WEB AUDIO API)
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(m) {
      this.muted = m;
    }

    playPickup() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(490, t + 0.085);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1500, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.12);
    }

    playRotate() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(370, t);
      osc.frequency.exponentialRampToValueAtTime(530, t + 0.055);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    }

    playDropValid() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      // Soft squishy plop
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(230, t);
      osc1.frequency.exponentialRampToValueAtTime(145, t + 0.06);
      osc1.frequency.exponentialRampToValueAtTime(310, t + 0.13);

      gain1.gain.setValueAtTime(0.001, t);
      gain1.gain.linearRampToValueAtTime(0.16, t + 0.014);
      gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(t);
      osc1.stop(t + 0.17);

      // Tiny cozy sparkle overtone
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(523.25, t + 0.03);
      osc2.frequency.exponentialRampToValueAtTime(659.25, t + 0.11);

      gain2.gain.setValueAtTime(0.001, t + 0.03);
      gain2.gain.linearRampToValueAtTime(0.055, t + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(t + 0.03);
      osc2.stop(t + 0.17);
    }

    playDropInvalid() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(84, t + 0.12);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    }

    playPurrNudge() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      const carrier = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const mainGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      carrier.type = 'triangle';
      carrier.frequency.setValueAtTime(118, t);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(24, t);
      lfoGain.gain.setValueAtTime(0.035, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, t);

      mainGain.gain.setValueAtTime(0.001, t);
      mainGain.gain.linearRampToValueAtTime(0.07, t + 0.05);
      mainGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

      lfo.connect(lfoGain);
      lfoGain.connect(mainGain.gain);
      carrier.connect(filter);
      filter.connect(mainGain);
      mainGain.connect(ctx.destination);

      carrier.start(t);
      lfo.start(t);
      carrier.stop(t + 0.3);
      lfo.stop(t + 0.3);
    }

    playHint() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const notes = [659.25, 880]; // E5 -> A5

      notes.forEach((freq, i) => {
        const start = t + i * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.085, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    }

    playWin() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      // Cozy ascending major-9th music-box chime
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.085;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, start);

        const overGain = ctx.createGain();
        overGain.gain.setValueAtTime(0.18, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 0.68);
        overtone.stop(start + 0.68);
      });

      // Warm cozy purr pad underneath
      const padNotes = [261.63, 329.63, 392.0];
      padNotes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + 0.12);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(620, t + 0.12);

        gain.gain.setValueAtTime(0.001, t + 0.12);
        gain.gain.linearRampToValueAtTime(0.045, t + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 1.45);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t + 0.12);
        osc.stop(t + 1.5);
      });
    }
  }

  // =========================================================================
  // 4. SPRING-DAMPER SQUISHY JELLY PHYSICS
  // =========================================================================
  class Spring {
    constructor(value, stiffness = 240, damping = 16) {
      this.x = value;
      this.v = 0;
      this.target = value;
      this.stiffness = stiffness;
      this.damping = damping;
    }

    step(dt) {
      const f = (this.target - this.x) * this.stiffness - this.v * this.damping;
      this.v += f * dt;
      this.x += this.v * dt;
      return this.x;
    }

    impulse(dv) {
      this.v += dv;
    }

    snap(val) {
      this.x = val;
      this.target = val;
      this.v = 0;
    }
  }

  // =========================================================================
  // 5. CAT PIECE ENTITY
  // =========================================================================
  class CatPiece {
    constructor(def, index) {
      this.id = index;
      this.type = def.type;
      this.name = def.name;
      this.shapeKey = def.shape;
      this.baseCells = SHAPES[def.shape].map(([x, y]) => [x, y]);
      this.fixed = !!def.fixed;

      this.rotation = def.initRot || 0;
      this.placed = !!def.fixed;
      this.gridX = def.fixed ? def.fixX : 0;
      this.gridY = def.fixed ? def.fixY : 0;

      // Remember previous valid spot in case of invalid drag drop
      this.prevPlaced = this.placed;
      this.prevGridX = this.gridX;
      this.prevGridY = this.gridY;
      this.prevRotation = this.rotation;

      // World visual position (center of bounding box)
      this.posX = new Spring(0, 290, 22);
      this.posY = new Spring(0, 290, 22);
      this.homeX = 0;
      this.homeY = 0;
      this.homeTilt = 0;

      // Rotation spring in radians
      const initRad = (this.rotation * Math.PI) / 2;
      this.angle = new Spring(initRad, 320, 20);

      // Squishy jelly squash & stretch + scale
      this.scaleX = new Spring(1, 260, 12);
      this.scaleY = new Spring(1, 260, 12);
      this.baseScale = new Spring(1, 260, 18);
      this.lift = new Spring(0, 280, 20); // 0 resting, 1 lifted

      // Velocity-driven jelly shear & micro-tilt
      this.skewX = new Spring(0, 190, 11);
      this.skewY = new Spring(0, 190, 11);
      this.wobbleAngle = new Spring(0, 180, 10);

      // Neighbor nudge offset
      this.nudgeX = new Spring(0, 240, 13);
      this.nudgeY = new Spring(0, 240, 13);

      // Drag physics tracking
      this.isDragging = false;
      this.isInvalidHover = false;
      this.prevX = 0;
      this.prevY = 0;
      this.vx = 0;
      this.vy = 0;
      this.grabOffsetX = 0;
      this.grabOffsetY = 0;
      this.zIndex = index;

      // Living animation state
      this.breathPhase = Math.random() * Math.PI * 2;
      this.tailPhase = Math.random() * Math.PI * 2;
      this.blinkTimer = 1.5 + Math.random() * 3.5;
      this.blinkProgress = 0; // 0 open, 1 closed
      this.happyTimer = 0;
      this.startledTimer = 0;
      this.hintPulse = 0;
      this.pupilX = 0;
      this.pupilY = 0;
      this.idleGazeTimer = 1 + Math.random() * 3;
      this.idleGazeX = 0;
      this.idleGazeY = 0;

      // Precompute local center of baseCells (at rotation 0)
      const bounds0 = getCellBounds(this.baseCells);
      this.baseW = bounds0.w;
      this.baseH = bounds0.h;
    }

    getCells(rot = this.rotation) {
      return rotateCellsCW(this.baseCells, rot);
    }

    getBounds(rot = this.rotation) {
      return getCellBounds(this.getCells(rot));
    }

    triggerPickupSquish() {
      this.scaleX.impulse(-1.4);
      this.scaleY.impulse(1.8);
      this.lift.target = 1;
      this.baseScale.target = 1.05;
    }

    triggerDropSquish() {
      this.scaleX.impulse(3.2);
      this.scaleY.impulse(-2.8);
      this.lift.target = 0;
      this.baseScale.target = 1.0;
      this.happyTimer = 0.55;
    }

    triggerRotateSquish() {
      this.scaleX.impulse(1.9);
      this.scaleY.impulse(-1.5);
      this.skewX.impulse(1.6);
    }

    triggerRejectBounce() {
      this.wobbleAngle.impulse(5.5);
      this.scaleX.impulse(2.2);
      this.scaleY.impulse(-1.8);
      this.startledTimer = 0.45;
    }

    triggerNeighborNudge(dirX, dirY) {
      const len = Math.hypot(dirX, dirY) || 1;
      const nx = dirX / len;
      const ny = dirY / len;
      this.nudgeX.impulse(nx * 140);
      this.nudgeY.impulse(ny * 140);
      // Compress along contact direction, bulge perpendicular
      if (Math.abs(nx) > Math.abs(ny)) {
        this.scaleX.impulse(-1.7);
        this.scaleY.impulse(1.5);
      } else {
        this.scaleX.impulse(1.5);
        this.scaleY.impulse(-1.7);
      }
      this.blinkTimer = Math.min(this.blinkTimer, 0.04);
    }
  }

  // =========================================================================
  // 6. MAIN GAME ENGINE & PROCEDURAL RENDERER
  // =========================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // HUD elements
  const levelIndicatorEl = document.getElementById('levelIndicator');
  const levelTitleEl = document.getElementById('levelTitle');
  const prevLevelBtn = document.getElementById('prevLevelBtn');
  const nextLevelNavBtn = document.getElementById('nextLevelNavBtn');
  const hintBtn = document.getElementById('hintBtn');
  const resetBtn = document.getElementById('resetBtn');
  const muteBtn = document.getElementById('muteBtn');
  const soundOnIcon = document.getElementById('soundOnIcon');
  const soundOffIcon = document.getElementById('soundOffIcon');
  const toastBanner = document.getElementById('toastBanner');
  const hudBottom = document.querySelector('.hud-bottom');
  const winOverlay = document.getElementById('winOverlay');
  const winHeading = document.getElementById('winHeading');
  const winSubtext = document.getElementById('winSubtext');
  const nextLevelBtn = document.getElementById('nextLevelBtn');
  const nextLevelLabel = document.getElementById('nextLevelLabel');
  const replayLevelBtn = document.getElementById('replayLevelBtn');

  const sound = new SoundEngine();

  // Game state
  const state = {
    levelIndex: 0,
    cols: 3,
    rows: 3,
    pieces: [],
    won: false,
    winTimer: 0,
    time: 0,
    zCounter: 20,

    // Layout geometry (recomputed on resize/level load)
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: 1,
    cellSize: 80,
    gridX: 0,
    gridY: 0,
    gridW: 0,
    gridH: 0,
    rugRect: { x: 0, y: 0, w: 0, h: 0, r: 28 },
    trayScale: 0.88,
    isPortrait: false,

    // Pointer & Drag state
    pointerX: window.innerWidth * 0.5,
    pointerY: window.innerHeight * 0.5,
    pointerInside: false,
    activePointerId: null,
    draggedPiece: null,
    hoveredPiece: null,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    lastTapTime: 0,
    lastTapPieceId: -1,
    hoverSnap: null, // { gx, gy, valid, cells, conflicts }

    // Hint state
    hint: null, // { pieceId, gridX, gridY, rotation, cells, timer, mode: 'place'|'remove' }

    // Particles & ambient dust motes
    particles: [],
    dustMotes: [],

    // Cached offscreen background (wood floor + woven rug + grid)
    bgCanvas: document.createElement('canvas'),
    bgDirty: true,

    // Toast timer
    toastTimeout: null
  };

  // Pre-seed soft floating sunlight dust motes
  function initDustMotes() {
    state.dustMotes = [];
    for (let i = 0; i < 20; i++) {
      state.dustMotes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.4 + Math.random() * 2.4,
        speed: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.24
      });
    }
  }

  function showToast(msg, duration = 2600) {
    toastBanner.textContent = msg;
    toastBanner.classList.add('visible');
    if (state.toastTimeout) clearTimeout(state.toastTimeout);
    state.toastTimeout = setTimeout(() => {
      toastBanner.classList.remove('visible');
    }, duration);
  }

  // =========================================================================
  // 7. RESPONSIVE LAYOUT & FLOOR STAGING SLOTS
  // =========================================================================
  function computeLayout() {
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = document.documentElement.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    state.width = W;
    state.height = H;
    state.dpr = dpr;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;

    const isPortrait = H > W * 0.98;
    state.isPortrait = isPortrait;

    const topSafe = W <= 680 ? 64 : 76;
    const bottomSafe = W <= 680 ? 48 : 54;
    const usableH = Math.max(240, H - topSafe - bottomSafe);

    const cols = state.cols;
    const rows = state.rows;

    let cellSize;
    if (!isPortrait) {
      // Landscape: generous left & right wooden floor wings for cats
      const maxGridW = W * 0.44;
      const maxGridH = usableH * 0.68;
      cellSize = Math.floor(Math.min(maxGridW / cols, maxGridH / rows, 94));
      cellSize = Math.max(48, cellSize);
      state.trayScale = W < 960 ? 0.78 : 0.86;
    } else {
      // Portrait: rug in upper-center, spacious staging tray underneath
      const maxGridW = (W - 56) * 0.86;
      const maxGridH = usableH * 0.44;
      cellSize = Math.floor(Math.min(maxGridW / cols, maxGridH / rows, 84));
      cellSize = Math.max(44, cellSize);
      state.trayScale = 0.74;
    }

    state.cellSize = cellSize;
    state.gridW = cols * cellSize;
    state.gridH = rows * cellSize;

    const rugPadX = Math.round(cellSize * 0.42);
    const rugPadY = Math.round(cellSize * 0.42);

    if (!isPortrait) {
      state.gridX = Math.round((W - state.gridW) * 0.5);
      state.gridY = Math.round(topSafe + (usableH - state.gridH) * 0.5);
    } else {
      state.gridX = Math.round((W - state.gridW) * 0.5);
      state.gridY = Math.round(topSafe + rugPadY + Math.max(8, usableH * 0.03));
    }

    state.rugRect = {
      x: state.gridX - rugPadX,
      y: state.gridY - rugPadY,
      w: state.gridW + rugPadX * 2,
      h: state.gridH + rugPadY * 2,
      r: Math.round(cellSize * 0.34)
    };

    assignHomeSlots();
    state.bgDirty = true;
  }

  function gridCenterForPiece(piece, gx, gy, rot = piece.rotation) {
    const b = piece.getBounds(rot);
    return {
      x: state.gridX + (gx + b.w * 0.5) * state.cellSize,
      y: state.gridY + (gy + b.h * 0.5) * state.cellSize
    };
  }

  function assignHomeSlots() {
    const movable = state.pieces.filter((p) => !p.fixed);
    const W = state.width;
    const H = state.height;
    const rug = state.rugRect;
    const topSafe = W <= 680 ? 68 : 82;
    const bottomSafe = W <= 680 ? 52 : 60;
    const S = state.cellSize * state.trayScale;

    if (!state.isPortrait) {
      // Split movable cats neatly across left and right wood-floor wings
      const leftPieces = [];
      const rightPieces = [];
      movable.forEach((p, idx) => {
        if (idx % 2 === 0) leftPieces.push(p);
        else rightPieces.push(p);
      });

      const availH = H - topSafe - bottomSafe;
      const colHeightUnits = (list) =>
        list.reduce((acc, p) => acc + p.getBounds(p.rotation).h, 0) + Math.max(0, list.length - 1) * 0.45;
      const colMaxWUnits = (list) =>
        list.reduce((m, p) => Math.max(m, p.getBounds(p.rotation).w), 1);

      const maxHUnits = Math.max(colHeightUnits(leftPieces), colHeightUnits(rightPieces), 1);
      const wingW = Math.max(80, Math.min(rug.x, W - (rug.x + rug.w)) - 24);
      const maxWUnits = Math.max(colMaxWUnits(leftPieces), colMaxWUnits(rightPieces), 1);
      const scaleH = (availH - 20) / (maxHUnits * state.cellSize);
      const scaleW = wingW / (maxWUnits * state.cellSize);
      state.trayScale = Math.max(0.56, Math.min(W < 960 ? 0.78 : 0.86, scaleH, scaleW));
      const lS = state.cellSize * state.trayScale;

      const leftCenterX = Math.max(lS * 0.9, rug.x * 0.5);
      const rightStart = rug.x + rug.w;
      const rightCenterX = Math.min(W - lS * 0.9, rightStart + (W - rightStart) * 0.5);

      const layoutColumn = (list, cx) => {
        const count = list.length;
        if (count === 0) return;
        const heights = list.map((p) => p.getBounds(p.rotation).h * lS);
        const totalH = heights.reduce((a, b) => a + b, 0);
        const gap = Math.min(34, Math.max(14, (availH - totalH) / (count + 1)));
        const blockH = totalH + gap * (count - 1);
        let cursorY = topSafe + Math.max(6, (availH - blockH) * 0.5);

        list.forEach((p, i) => {
          const b = p.getBounds(p.rotation);
          const halfW = (b.w * lS) * 0.5 + 14;
          p.homeX = Math.max(halfW, Math.min(W - halfW, cx));
          p.homeY = cursorY + heights[i] * 0.5;
          p.homeTilt = ((p.id % 3) - 1) * 0.04;
          cursorY += heights[i] + gap;
        });
      };

      layoutColumn(leftPieces, leftCenterX);
      layoutColumn(rightPieces, rightCenterX);
    } else {
      // Portrait: arrange movable cats in 2 tidy non-overlapping rows beneath the rug
      const trayTop = rug.y + rug.h + 16;
      const trayBottom = H - bottomSafe - 10;
      const trayH = Math.max(120, trayBottom - trayTop);
      const count = movable.length;

      // Sort by height descending so tall pieces share row space cleanly, or split balanced
      const row1Count = Math.ceil(count / 2);
      const row1 = movable.slice(0, row1Count);
      const row2 = movable.slice(row1Count);

      const getRowDims = (list) => {
        let sumW = 0;
        let maxH = 0;
        for (const p of list) {
          const b = p.getBounds(p.rotation);
          sumW += b.w;
          if (b.h > maxH) maxH = b.h;
        }
        return { sumW, maxH };
      };

      const d1 = getRowDims(row1);
      const d2 = getRowDims(row2);
      const margin = 16;
      const availW = W - margin * 2;
      const totalHUnits = d1.maxH + (row2.length > 0 ? d2.maxH + 0.45 : 0);
      const maxWUnits = Math.max(d1.sumW + Math.max(0, row1.length - 1) * 0.45, d2.sumW + Math.max(0, row2.length - 1) * 0.45);

      const scaleByH = (trayH - 12) / (Math.max(1, totalHUnits) * state.cellSize);
      const scaleByW = (availW - 12) / (Math.max(1, maxWUnits) * state.cellSize);
      state.trayScale = Math.max(0.46, Math.min(0.76, scaleByH, scaleByW));

      const pS = state.cellSize * state.trayScale;

      const placeRow = (list, rowY) => {
        const n = list.length;
        if (n === 0) return;
        const widths = list.map((p) => p.getBounds(p.rotation).w * pS);
        const totalW = widths.reduce((a, b) => a + b, 0);
        const gap = Math.min(28, Math.max(10, (availW - totalW) / (n + 1)));
        const usedW = totalW + gap * (n - 1);
        let cursorX = (W - usedW) * 0.5;

        list.forEach((p, i) => {
          p.homeX = cursorX + widths[i] * 0.5;
          p.homeY = rowY;
          p.homeTilt = ((p.id % 3) - 1) * 0.03;
          cursorX += widths[i] + gap;
        });
      };

      if (row2.length === 0) {
        placeRow(row1, trayTop + trayH * 0.5);
      } else {
        const h1 = d1.maxH * pS;
        const h2 = d2.maxH * pS;
        const rowGap = Math.max(12, Math.min(26, trayH - h1 - h2));
        const blockH = h1 + rowGap + h2;
        const startY = trayTop + Math.max(4, (trayH - blockH) * 0.5);
        placeRow(row1, startY + h1 * 0.5);
        placeRow(row2, startY + h1 + rowGap + h2 * 0.5);
      }
    }

    // Update target positions for every piece
    for (const p of state.pieces) {
      if (p.placed) {
        const c = gridCenterForPiece(p, p.gridX, p.gridY, p.rotation);
        p.posX.target = c.x;
        p.posY.target = c.y;
        p.baseScale.target = 1.0;
        if (p.fixed) {
          p.posX.snap(c.x);
          p.posY.snap(c.y);
          p.baseScale.snap(1.0);
        }
      } else if (!p.isDragging) {
        p.posX.target = p.homeX;
        p.posY.target = p.homeY;
        p.baseScale.target = state.trayScale;
      }
    }
  }

  // =========================================================================
  // 8. LEVEL LOADING & HUD SYNC
  // =========================================================================
  function loadLevel(idx, animateEntrance = true) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
    const lvl = LEVELS[state.levelIndex];
    state.cols = lvl.cols;
    state.rows = lvl.rows;
    state.won = false;
    state.winTimer = 0;
    state.draggedPiece = null;
    state.hoverSnap = null;
    state.hint = null;
    state.particles = [];

    winOverlay.classList.add('hidden');
    if (hudBottom) hudBottom.classList.remove('dimmed');
    toastBanner.classList.remove('visible');

    state.pieces = lvl.pieces.map((def, i) => new CatPiece(def, i));

    computeLayout();

    // Place pieces at their starting coordinates with a cute cozy pop-in!
    state.pieces.forEach((p, idx) => {
      if (p.placed) {
        const c = gridCenterForPiece(p, p.gridX, p.gridY, p.rotation);
        p.posX.snap(c.x);
        p.posY.snap(c.y);
        p.baseScale.snap(1.0);
      } else {
        p.posX.snap(p.homeX);
        p.posY.snap(animateEntrance ? p.homeY + 24 : p.homeY);
        p.posY.target = p.homeY;
        p.baseScale.snap(animateEntrance ? state.trayScale * 0.72 : state.trayScale);
        p.baseScale.target = state.trayScale;
      }
      if (animateEntrance) {
        p.scaleX.impulse(1.4 + idx * 0.15);
        p.scaleY.impulse(-1.2 - idx * 0.12);
      }
    });

    updateHUD();
  }

  function updateHUD() {
    const lvl = LEVELS[state.levelIndex];
    levelIndicatorEl.textContent = `Level ${state.levelIndex + 1}/${LEVELS.length}`;
    levelTitleEl.textContent = lvl.name;
    prevLevelBtn.disabled = state.levelIndex === 0;
    nextLevelNavBtn.disabled = state.levelIndex === LEVELS.length - 1;
  }

  // =========================================================================
  // 9. OFFSCREEN STATIC ROOM RENDERER (WOOD FLOOR + WOVEN RUG + GRID)
  // =========================================================================
  function roundRectPath(c, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function renderStaticBackground() {
    const W = state.width;
    const H = state.height;
    const dpr = state.dpr;

    state.bgCanvas.width = Math.round(W * dpr);
    state.bgCanvas.height = Math.round(H * dpr);
    const bctx = state.bgCanvas.getContext('2d');
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rand = seededRandom(1337);

    // --- A. Warm Light-Wood Plank Floor ---
    const plankH = Math.max(54, Math.min(82, Math.round(H / 10)));
    const plankColors = ['#EDD3AE', '#E7CAA0', '#F0D9B7', '#E4C498', '#EBD0AA'];

    bctx.fillStyle = '#EBD0AA';
    bctx.fillRect(0, 0, W, H);

    const rowsCount = Math.ceil(H / plankH) + 1;
    for (let r = 0; r < rowsCount; r++) {
      const py = r * plankH;
      const offset = ((r * 197) % 320) - 160;
      let px = offset;

      while (px < W + 40) {
        const pw = 240 + Math.floor(rand() * 210);
        const col = plankColors[Math.floor(rand() * plankColors.length)];

        // Plank base fill with subtle warm vertical shading
        const grad = bctx.createLinearGradient(0, py, 0, py + plankH);
        grad.addColorStop(0, col);
        grad.addColorStop(0.5, col);
        grad.addColorStop(1, '#DFBE92');
        bctx.fillStyle = grad;
        bctx.fillRect(px, py, pw, plankH);

        // Subtle organic wood grain strokes
        bctx.save();
        bctx.beginPath();
        bctx.rect(px, py, pw, plankH);
        bctx.clip();

        bctx.strokeStyle = 'rgba(166, 118, 72, 0.085)';
        bctx.lineWidth = 1.2;
        const grains = 4 + Math.floor(rand() * 4);
        for (let g = 0; g < grains; g++) {
          const gy = py + 6 + rand() * (plankH - 12);
          const wave = (rand() - 0.5) * 8;
          bctx.beginPath();
          bctx.moveTo(px - 5, gy);
          bctx.bezierCurveTo(
            px + pw * 0.33, gy + wave,
            px + pw * 0.66, gy - wave * 0.8,
            px + pw + 5, gy + wave * 0.3
          );
          bctx.stroke();
        }

        // Occasional delicate wood knot
        if (rand() < 0.26) {
          const kx = px + 40 + rand() * (pw - 80);
          const ky = py + 14 + rand() * (plankH - 28);
          const kr = 4 + rand() * 5;
          bctx.strokeStyle = 'rgba(155, 108, 66, 0.11)';
          bctx.beginPath();
          bctx.ellipse(kx, ky, kr * 2.1, kr * 0.72, 0, 0, Math.PI * 2);
          bctx.stroke();
        }
        bctx.restore();

        // Subtle vertical butt-joint seam
        bctx.strokeStyle = 'rgba(148, 102, 62, 0.19)';
        bctx.lineWidth = 1.2;
        bctx.beginPath();
        bctx.moveTo(px, py);
        bctx.lineTo(px, py + plankH);
        bctx.stroke();

        px += pw;
      }

      // Horizontal plank groove seam + warm highlight edge
      bctx.strokeStyle = 'rgba(146, 100, 60, 0.22)';
      bctx.lineWidth = 1.3;
      bctx.beginPath();
      bctx.moveTo(0, py);
      bctx.lineTo(W, py);
      bctx.stroke();

      bctx.strokeStyle = 'rgba(255, 245, 224, 0.28)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(0, py + 1.4);
      bctx.lineTo(W, py + 1.4);
      bctx.stroke();
    }

    // Warm sunlit vignette around edges
    const vig = bctx.createRadialGradient(
      W * 0.48, H * 0.45, Math.min(W, H) * 0.22,
      W * 0.5, H * 0.5, Math.max(W, H) * 0.78
    );
    vig.addColorStop(0, 'rgba(255, 248, 226, 0.08)');
    vig.addColorStop(0.68, 'rgba(180, 120, 68, 0.03)');
    vig.addColorStop(1, 'rgba(122, 74, 38, 0.18)');
    bctx.fillStyle = vig;
    bctx.fillRect(0, 0, W, H);

    // --- B. Soft Pastel Pink/Coral Woven Center Mat ---
    const rug = state.rugRect;

    // Cute subtle woven tassels along left & right edges of the rug
    const tasselCount = Math.max(6, Math.floor((rug.h - rug.r * 1.4) / 22));
    const tasselSpan = rug.h - rug.r * 1.5;
    bctx.lineCap = 'round';
    for (let i = 0; i < tasselCount; i++) {
      const ty = rug.y + rug.r * 0.75 + (tasselSpan * i) / Math.max(1, tasselCount - 1);
      // Drop shadow under tassels
      bctx.strokeStyle = 'rgba(105, 62, 40, 0.16)';
      bctx.lineWidth = 5;
      bctx.beginPath();
      bctx.moveTo(rug.x - 10, ty + 3);
      bctx.lineTo(rug.x + 2, ty + 3);
      bctx.moveTo(rug.x + rug.w - 2, ty + 3);
      bctx.lineTo(rug.x + rug.w + 10, ty + 3);
      bctx.stroke();

      // Cream cotton tassel fringe
      bctx.strokeStyle = '#FDF4EB';
      bctx.lineWidth = 4.5;
      bctx.beginPath();
      bctx.moveTo(rug.x - 10, ty);
      bctx.lineTo(rug.x + 2, ty);
      bctx.moveTo(rug.x + rug.w - 2, ty);
      bctx.lineTo(rug.x + rug.w + 10, ty);
      bctx.stroke();
    }

    // Soft grounded shadow under the rug
    bctx.save();
    bctx.shadowColor = 'rgba(102, 58, 36, 0.24)';
    bctx.shadowBlur = 28;
    bctx.shadowOffsetX = 4;
    bctx.shadowOffsetY = 12;
    roundRectPath(bctx, rug.x, rug.y, rug.w, rug.h, rug.r);
    bctx.fillStyle = '#F3A19D';
    bctx.fill();
    bctx.restore();

    // Rug gradient base + woven chevron/zigzag pattern clipped inside
    bctx.save();
    roundRectPath(bctx, rug.x, rug.y, rug.w, rug.h, rug.r);
    const rugGrad = bctx.createLinearGradient(rug.x, rug.y, rug.x + rug.w, rug.y + rug.h);
    rugGrad.addColorStop(0, '#F7ACA7');
    rugGrad.addColorStop(0.5, '#F29C98');
    rugGrad.addColorStop(1, '#EA908C');
    bctx.fillStyle = rugGrad;
    bctx.fill();
    bctx.clip();

    // Subtle chevron / zigzag woven pattern
    const zigW = 26;
    const zigH = 11;
    const rowGap = 20;
    bctx.lineCap = 'round';
    bctx.lineJoin = 'round';

    for (let y = rug.y - rowGap; y < rug.y + rug.h + rowGap * 2; y += rowGap) {
      // Soft cream thread chevron
      bctx.strokeStyle = 'rgba(255, 245, 240, 0.24)';
      bctx.lineWidth = 3.2;
      bctx.beginPath();
      let up = true;
      for (let x = rug.x - zigW; x <= rug.x + rug.w + zigW; x += zigW * 0.5) {
        const yy = up ? y : y + zigH;
        if (x === rug.x - zigW) bctx.moveTo(x, yy);
        else bctx.lineTo(x, yy);
        up = !up;
      }
      bctx.stroke();

      // Subtle deeper coral shadow chevron tucked right below
      bctx.strokeStyle = 'rgba(196, 98, 94, 0.14)';
      bctx.lineWidth = 2.0;
      bctx.beginPath();
      up = true;
      for (let x = rug.x - zigW; x <= rug.x + rug.w + zigW; x += zigW * 0.5) {
        const yy = (up ? y : y + zigH) + 3.2;
        if (x === rug.x - zigW) bctx.moveTo(x, yy);
        else bctx.lineTo(x, yy);
        up = !up;
      }
      bctx.stroke();
    }

    // Subtle vertical woven thread cross-hatch texture
    bctx.strokeStyle = 'rgba(255, 250, 245, 0.06)';
    bctx.lineWidth = 1;
    for (let x = rug.x; x < rug.x + rug.w; x += 6) {
      bctx.beginPath();
      bctx.moveTo(x, rug.y);
      bctx.lineTo(x, rug.y + rug.h);
      bctx.stroke();
    }

    // Soft top-left fabric sheen on rug
    const rugSheen = bctx.createLinearGradient(rug.x, rug.y, rug.x, rug.y + rug.h);
    rugSheen.addColorStop(0, 'rgba(255, 252, 248, 0.18)');
    rugSheen.addColorStop(0.25, 'rgba(255, 252, 248, 0)');
    rugSheen.addColorStop(1, 'rgba(155, 68, 66, 0.10)');
    bctx.fillStyle = rugSheen;
    bctx.fillRect(rug.x, rug.y, rug.w, rug.h);

    bctx.restore();

    // Rug outer soft hem border + cozy stitched inset line
    roundRectPath(bctx, rug.x, rug.y, rug.w, rug.h, rug.r);
    bctx.strokeStyle = 'rgba(255, 244, 238, 0.72)';
    bctx.lineWidth = 3;
    bctx.stroke();

    bctx.save();
    roundRectPath(bctx, rug.x + 9, rug.y + 9, rug.w - 18, rug.h - 18, Math.max(8, rug.r - 8));
    bctx.setLineDash([7, 7]);
    bctx.strokeStyle = 'rgba(255, 248, 244, 0.52)';
    bctx.lineWidth = 1.8;
    bctx.stroke();
    bctx.restore();

    // --- C. Crisp White-Outlined Puzzle Grid ---
    const gx = state.gridX;
    const gy = state.gridY;
    const S = state.cellSize;

    // Gentle outer soft bed behind grid
    roundRectPath(bctx, gx - 6, gy - 6, state.gridW + 12, state.gridH + 12, 16);
    bctx.fillStyle = 'rgba(202, 108, 104, 0.14)';
    bctx.fill();

    // Individual crisp white-outlined cells
    const cellPad = 2.5;
    const cellRadius = Math.max(8, S * 0.14);

    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cx = gx + c * S + cellPad;
        const cy = gy + r * S + cellPad;
        const cw = S - cellPad * 2;
        const ch = S - cellPad * 2;

        roundRectPath(bctx, cx, cy, cw, ch, cellRadius);
        bctx.fillStyle = 'rgba(255, 249, 245, 0.25)';
        bctx.fill();

        bctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
        bctx.lineWidth = 2.4;
        bctx.stroke();
      }
    }

    // Crisp unified white outer grid frame
    roundRectPath(bctx, gx - 2, gy - 2, state.gridW + 4, state.gridH + 4, cellRadius + 3);
    bctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    bctx.lineWidth = 3.2;
    bctx.stroke();

    state.bgDirty = false;
  }

  // Soft diagonal golden sunbeams & window shadow overlay
  function drawSunbeams(pass) {
    const W = state.width;
    const H = state.height;
    const drift = Math.sin(state.time * 0.35) * 14;

    ctx.save();
    // Diagonal window light angle (~32 degrees)
    ctx.translate(W * 0.5 + drift, H * 0.5);
    ctx.rotate(-0.56);

    const diag = Math.hypot(W, H) * 1.25;

    if (pass === 'floor') {
      // Soft windowpane golden rays
      const rayBands = [
        { offset: -diag * 0.28, width: diag * 0.18, alpha: 0.16 },
        { offset: -diag * 0.03, width: diag * 0.21, alpha: 0.19 },
        { offset: diag * 0.25,  width: diag * 0.16, alpha: 0.13 }
      ];

      for (const band of rayBands) {
        const g = ctx.createLinearGradient(0, band.offset - band.width * 0.5, 0, band.offset + band.width * 0.5);
        g.addColorStop(0, 'rgba(255, 245, 200, 0)');
        g.addColorStop(0.22, `rgba(255, 244, 194, ${band.alpha})`);
        g.addColorStop(0.78, `rgba(255, 241, 186, ${band.alpha * 0.92})`);
        g.addColorStop(1, 'rgba(255, 245, 200, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(-diag * 0.65, band.offset - band.width * 0.5, diag * 1.3, band.width);
      }

      // Gentle soft window frame mullion shadows between the beams
      const mullionOffsets = [-diag * 0.16, diag * 0.11];
      for (const mo of mullionOffsets) {
        const mg = ctx.createLinearGradient(0, mo - 24, 0, mo + 24);
        mg.addColorStop(0, 'rgba(118, 76, 48, 0)');
        mg.addColorStop(0.5, 'rgba(118, 76, 48, 0.055)');
        mg.addColorStop(1, 'rgba(118, 76, 48, 0)');
        ctx.fillStyle = mg;
        ctx.fillRect(-diag * 0.65, mo - 24, diag * 1.3, 48);
      }
    } else {
      // Delicate warm golden sunlight glaze & floating sunlit dust motes over scene
      const glaze = ctx.createLinearGradient(-diag * 0.5, -diag * 0.3, diag * 0.4, diag * 0.3);
      glaze.addColorStop(0, 'rgba(255, 244, 202, 0.08)');
      glaze.addColorStop(0.5, 'rgba(255, 244, 202, 0.03)');
      glaze.addColorStop(1, 'rgba(120, 74, 48, 0.03)');
      ctx.fillStyle = glaze;
      ctx.fillRect(-diag * 0.65, -diag * 0.65, diag * 1.3, diag * 1.3);
    }

    ctx.restore();

    if (pass === 'top') {
      // Gentle drifting sunlit dust motes
      ctx.save();
      for (const m of state.dustMotes) {
        const mx = ((m.x + state.time * m.speed * 0.6) % 1.06 - 0.03) * W;
        const my = ((m.y + state.time * m.speed * 0.38) % 1.06 - 0.03) * H;
        const twinkle = 0.55 + 0.45 * Math.sin(state.time * 1.6 + m.phase);
        ctx.fillStyle = `rgba(255, 250, 224, ${m.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // 10. PROCEDURAL HAND-DRAWN CAT RENDERER
  // =========================================================================
  const CAT_PALETTES = {
    black: {
      fur: '#2A2C36',
      furLight: '#3B3E4D',
      furDark: '#1C1D24',
      ink: '#17171E',
      earInner: '#C9838E',
      cheek: 'rgba(244, 134, 146, 0.45)',
      eyeColor: '#FFD24C',
      nose: '#E994A2'
    },
    charcoal: {
      fur: '#4E5361',
      furLight: '#6A7082',
      furDark: '#3A3E4A',
      ink: '#292C36',
      earInner: '#D699A2',
      cheek: 'rgba(244, 144, 150, 0.42)',
      eyeColor: '#F7E09E',
      nose: '#E59AA5'
    },
    tabby: {
      fur: '#C6CDD6',
      furLight: '#E1E6EC',
      furDark: '#9CA6B4',
      stripe: '#8590A0',
      ink: '#4C5260',
      earInner: '#EEAAB0',
      cheek: 'rgba(245, 145, 148, 0.46)',
      eyeColor: '#414652',
      nose: '#E8979F'
    },
    calico: {
      fur: '#FFF8EE',
      furLight: '#FFFFFF',
      furDark: '#F0E3D1',
      patchOrange: '#EE9548',
      patchDark: '#3D3942',
      bib: '#7CC5F2',
      bibTrim: '#EBF8FF',
      bell: '#F7C948',
      ink: '#4A3A34',
      earInner: '#F4A6AC',
      cheek: 'rgba(246, 148, 142, 0.46)',
      eyeColor: '#48382F',
      nose: '#EE9A9E'
    },
    kitten: {
      fur: '#F6A04D',
      furLight: '#FFC07A',
      furDark: '#DE8231',
      stripe: '#CC6B20',
      ink: '#6B3B1E',
      earInner: '#F7B0B0',
      cheek: 'rgba(244, 114, 108, 0.44)',
      eyeColor: '#362319',
      nose: '#E87E84'
    },
    mochi: {
      fur: '#F4E5CF',
      furLight: '#FFF5E7',
      furDark: '#E2CCA9',
      point: '#8E6852',
      ink: '#543D30',
      earInner: '#E5A3A1',
      cheek: 'rgba(242, 142, 138, 0.44)',
      eyeColor: '#5DAEE8',
      nose: '#B57B6A'
    }
  };

  function getCatAnatomy(piece) {
    // Returns local cell coordinates (in rotation-0 grid units) for head, silhouette paws, tucked paws, tail
    const sk = piece.shapeKey;
    if (piece.type === 'black' && sk === 'I4') {
      return {
        head: [0, 0],
        headScale: 1.0,
        silhouettePaws: [[-0.50, -0.15], [-0.50, 0.21]],
        tuckedPaws: [],
        tailStart: [3.34, 0.08],
        tailCtrl: [3.56, -0.22],
        tailEnd: [3.32, -0.44]
      };
    }
    if (piece.type === 'calico' && sk === 'O4') {
      return {
        head: [0.5, 0.14],
        headScale: 1.18,
        earAnchorY: -0.34,
        silhouettePaws: [[0.20, 1.43], [0.80, 1.43]],
        tuckedPaws: [],
        tailStart: [1.34, 1.08],
        tailCtrl: [1.66, 0.78],
        tailEnd: [1.44, 0.42]
      };
    }
    if (sk === 'L3') {
      return {
        head: [0, 0],
        headScale: 1.0,
        silhouettePaws: [],
        tuckedPaws: [[-0.20, 0.44], [0.20, 0.44]],
        tailStart: [1.34, 1.08],
        tailCtrl: [1.64, 0.74],
        tailEnd: [1.36, 0.48]
      };
    }
    if (sk === 'J4') {
      return {
        head: [1, 0],
        headScale: 1.0,
        silhouettePaws: [],
        tuckedPaws: [[0.78, 0.44], [1.22, 0.44]],
        tailStart: [-0.34, 2.04],
        tailCtrl: [-0.66, 1.66],
        tailEnd: [-0.34, 1.44]
      };
    }
    if (sk === 'L4') {
      return {
        head: [0, 0],
        headScale: 1.0,
        silhouettePaws: [],
        tuckedPaws: [[-0.22, 0.44], [0.22, 0.44]],
        tailStart: [1.34, 2.04],
        tailCtrl: [1.66, 1.66],
        tailEnd: [1.34, 1.44]
      };
    }
    if (sk === 'T4') {
      return {
        head: [1, 0],
        headScale: 1.02,
        silhouettePaws: [[0.0, 0.43], [2.0, 0.43]],
        tuckedPaws: [],
        tailStart: [1.14, 1.36],
        tailCtrl: [1.56, 1.44],
        tailEnd: [1.62, 1.06]
      };
    }
    if (sk === 'Z4') {
      return {
        head: [0, 0],
        headScale: 1.0,
        silhouettePaws: [],
        tuckedPaws: [[-0.18, 0.36], [0.20, 0.36]],
        tailStart: [2.34, 1.04],
        tailCtrl: [2.64, 0.68],
        tailEnd: [2.34, 0.48]
      };
    }
    if (sk === 'S4') {
      return {
        head: [2, 0],
        headScale: 1.0,
        silhouettePaws: [],
        tuckedPaws: [[1.80, 0.36], [2.18, 0.36]],
        tailStart: [-0.34, 1.04],
        tailCtrl: [-0.64, 0.68],
        tailEnd: [-0.34, 0.48]
      };
    }
    // K1 (Tiny Orange Kitten)
    return {
      head: [0, 0],
      headScale: 0.96,
      silhouettePaws: [[-0.24, 0.44], [0.24, 0.44]],
      tuckedPaws: [],
      tailStart: [0.35, 0.18],
      tailCtrl: [0.62, -0.02],
      tailEnd: [0.50, -0.28]
    };
  }

  // Helper: trace unified body cells + seamless connecting bridges in local coords
  function traceUnifiedBodyCells(c, piece, S) {
    const cells = piece.baseCells;
    const cx0 = piece.baseW * 0.5 - 0.5;
    const cy0 = piece.baseH * 0.5 - 0.5;
    const inset = S * 0.055;
    const cw = S - inset * 2;
    const r = S * 0.34;

    const cellSet = new Set(cells.map(([x, y]) => `${x},${y}`));

    // Draw each cell rounded rectangle
    for (let i = 0; i < cells.length; i++) {
      const [x, y] = cells[i];
      const px = (x - cx0) * S - cw * 0.5;
      const py = (y - cy0) * S - cw * 0.5;
      const rad = Math.min(r, cw * 0.5);
      c.moveTo(px + rad, py);
      c.arcTo(px + cw, py, px + cw, py + cw, rad);
      c.arcTo(px + cw, py + cw, px, py + cw, rad);
      c.arcTo(px, py + cw, px, py, rad);
      c.arcTo(px, py, px + cw, py, rad);
      c.closePath();
    }

    // Draw connecting bridges between orthogonally adjacent cells (merging silhouette!)
    for (let i = 0; i < cells.length; i++) {
      const [x, y] = cells[i];
      const px = (x - cx0) * S;
      const py = (y - cy0) * S;

      // Right neighbor
      if (cellSet.has(`${x + 1},${y}`)) {
        c.rect(px, py - cw * 0.5, S, cw);
      }
      // Bottom neighbor
      if (cellSet.has(`${x},${y + 1}`)) {
        c.rect(px - cw * 0.5, py, cw, S);
      }
      // Fill center of any 2x2 quad
      if (
        cellSet.has(`${x + 1},${y}`) &&
        cellSet.has(`${x},${y + 1}`) &&
        cellSet.has(`${x + 1},${y + 1}`)
      ) {
        c.rect(px, py, S, S);
      }
    }
  }

  function getEarTriangles(anatomy, piece, S) {
    const cx0 = piece.baseW * 0.5 - 0.5;
    const cy0 = piece.baseH * 0.5 - 0.5;
    const hx = (anatomy.head[0] - cx0) * S;
    const hy = (anatomy.head[1] - cy0) * S;
    const hs = anatomy.headScale;

    const earSpread = S * 0.27 * hs;
    const earBaseY = anatomy.earAnchorY !== undefined
      ? (anatomy.earAnchorY - cy0) * S
      : hy - S * 0.31 * hs;
    const earH = S * 0.25 * hs;
    const earW = S * 0.18 * hs;

    return [
      // Left ear
      {
        tip: [hx - earSpread - earW * 0.32, earBaseY - earH],
        base1: [hx - earSpread - earW * 0.85, earBaseY + earH * 0.32],
        base2: [hx - earSpread + earW * 0.72, earBaseY - earH * 0.02]
      },
      // Right ear
      {
        tip: [hx + earSpread + earW * 0.32, earBaseY - earH],
        base1: [hx + earSpread - earW * 0.72, earBaseY - earH * 0.02],
        base2: [hx + earSpread + earW * 0.85, earBaseY + earH * 0.32]
      }
    ];
  }

  function traceEarPath(c, ear) {
    c.beginPath();
    c.moveTo(ear.base1[0], ear.base1[1]);
    c.quadraticCurveTo(
      (ear.base1[0] + ear.tip[0]) * 0.5 - 2,
      (ear.base1[1] + ear.tip[1]) * 0.5 - 2,
      ear.tip[0],
      ear.tip[1]
    );
    c.quadraticCurveTo(
      (ear.base2[0] + ear.tip[0]) * 0.5 + 2,
      (ear.base2[1] + ear.tip[1]) * 0.5 - 2,
      ear.base2[0],
      ear.base2[1]
    );
    c.closePath();
  }

  function drawSilhouettePass(c, piece, anatomy, ears, S, tailWag, mode, strokeColor, fillColor, extraWidth) {
    const cx0 = piece.baseW * 0.5 - 0.5;
    const cy0 = piece.baseH * 0.5 - 0.5;

    // Tail stroke
    const tsX = (anatomy.tailStart[0] - cx0) * S;
    const tsY = (anatomy.tailStart[1] - cy0) * S;
    const tcX = (anatomy.tailCtrl[0] - cx0) * S + tailWag * S * 0.06;
    const tcY = (anatomy.tailCtrl[1] - cy0) * S + tailWag * S * 0.03;
    const teX = (anatomy.tailEnd[0] - cx0) * S + tailWag * S * 0.11;
    const teY = (anatomy.tailEnd[1] - cy0) * S + tailWag * S * 0.05;

    const tailThick = piece.type === 'kitten' ? S * 0.14 : S * 0.175;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    c.beginPath();
    c.moveTo(tsX, tsY);
    c.quadraticCurveTo(tcX, tcY, teX, teY);
    if (mode === 'strokeAndFill' || mode === 'strokeOnly') {
      c.strokeStyle = strokeColor;
      c.lineWidth = tailThick + extraWidth;
      c.stroke();
    } else if (mode === 'fillOnly') {
      c.strokeStyle = fillColor;
      c.lineWidth = tailThick;
      c.stroke();
    }

    // Ears
    for (const ear of ears) {
      traceEarPath(c, ear);
      if (mode === 'strokeAndFill') {
        c.strokeStyle = strokeColor;
        c.lineWidth = extraWidth;
        c.stroke();
        c.fillStyle = fillColor;
        c.fill();
      } else if (mode === 'strokeOnly') {
        c.strokeStyle = strokeColor;
        c.lineWidth = extraWidth;
        c.stroke();
      } else {
        c.fillStyle = fillColor;
        c.fill();
      }
    }

    // Outstretched / peeking silhouette paws (prominent on Long Black Cat, cozy nubs on Kitten/Calico/Tabby)
    const pawRx = piece.type === 'black' ? S * 0.155 : S * 0.115;
    const pawRy = piece.type === 'black' ? S * 0.095 : S * 0.088;
    for (const [pxu, pyu] of anatomy.silhouettePaws) {
      const px = (pxu - cx0) * S;
      const py = (pyu - cy0) * S;
      c.beginPath();
      c.ellipse(px, py, pawRx, pawRy, 0, 0, Math.PI * 2);
      if (mode === 'strokeAndFill') {
        c.strokeStyle = strokeColor;
        c.lineWidth = extraWidth;
        c.stroke();
        c.fillStyle = fillColor;
        c.fill();
      } else if (mode === 'strokeOnly') {
        c.strokeStyle = strokeColor;
        c.lineWidth = extraWidth;
        c.stroke();
      } else {
        c.fillStyle = fillColor;
        c.fill();
      }
    }

    // Main unified polyomino body
    c.beginPath();
    traceUnifiedBodyCells(c, piece, S);
    if (mode === 'strokeAndFill') {
      c.strokeStyle = strokeColor;
      c.lineWidth = extraWidth;
      c.stroke();
      c.fillStyle = fillColor;
      c.fill();
    } else if (mode === 'strokeOnly') {
      c.strokeStyle = strokeColor;
      c.lineWidth = extraWidth;
      c.stroke();
    } else {
      c.fillStyle = fillColor;
      c.fill();
    }
  }

  function drawFurMarkings(c, piece, anatomy, pal, S, tailWag) {
    const cx0 = piece.baseW * 0.5 - 0.5;
    const cy0 = piece.baseH * 0.5 - 0.5;
    const cells = piece.baseCells;

    // Clip all fur patches, stripes & jelly gloss strictly inside the seamless unified body!
    c.save();
    c.beginPath();
    traceUnifiedBodyCells(c, piece, S);
    c.clip('nonzero');

    // 1. Subtle soft inner plumpness shading (bottom-right warm depth)
    const minX = -piece.baseW * 0.5 * S;
    const minY = -piece.baseH * 0.5 * S;
    const bw = piece.baseW * S;
    const bh = piece.baseH * S;

    const shadeGrad = c.createLinearGradient(minX, minY, minX + bw * 0.7, minY + bh);
    shadeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    shadeGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
    shadeGrad.addColorStop(1, 'rgba(25, 14, 18, 0.14)');
    c.fillStyle = shadeGrad;
    c.fillRect(minX - 10, minY - 10, bw + 20, bh + 20);

    // 2. Species-specific fur markings
    if (piece.type === 'calico') {
      // Adorable warm orange & dark charcoal calico patches!
      const hx = (anatomy.head[0] - cx0) * S;
      const hy = (anatomy.head[1] - cy0) * S;

      // Orange forehead/left patch
      c.fillStyle = pal.patchOrange;
      c.beginPath();
      c.ellipse(hx - S * 0.28 * anatomy.headScale, hy - S * 0.16, S * 0.34, S * 0.28, -0.35, 0, Math.PI * 2);
      c.fill();

      // Charcoal right-side head patch
      c.fillStyle = pal.patchDark;
      c.beginPath();
      c.ellipse(hx + S * 0.32 * anatomy.headScale, hy - S * 0.18, S * 0.3, S * 0.24, 0.3, 0, Math.PI * 2);
      c.fill();

      // Additional cozy organic patches on non-head cells
      cells.forEach(([x, y], idx) => {
        const px = (x - cx0) * S;
        const py = (y - cy0) * S;
        if (idx === 1) {
          c.fillStyle = pal.patchOrange;
          c.beginPath();
          c.ellipse(px + S * 0.2, py + S * 0.15, S * 0.34, S * 0.26, 0.4, 0, Math.PI * 2);
          c.fill();
        } else if (idx === 2) {
          c.fillStyle = pal.patchDark;
          c.beginPath();
          c.ellipse(px - S * 0.15, py + S * 0.22, S * 0.32, S * 0.25, -0.25, 0, Math.PI * 2);
          c.fill();
        } else if (idx === 3) {
          c.fillStyle = pal.patchOrange;
          c.beginPath();
          c.ellipse(px + S * 0.16, py + S * 0.14, S * 0.36, S * 0.28, 0.2, 0, Math.PI * 2);
          c.fill();
        }
      });
    } else if (piece.type === 'tabby') {
      // Soft cream tummy/face oval + delicate striped grey tabby bands
      const hx = (anatomy.head[0] - cx0) * S;
      const hy = (anatomy.head[1] - cy0) * S;

      c.fillStyle = pal.furLight;
      c.beginPath();
      c.ellipse(hx, hy + S * 0.12, S * 0.26, S * 0.19, 0, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = pal.stripe;
      c.lineCap = 'round';
      c.lineWidth = Math.max(2.6, S * 0.052);

      // Forehead tabby "M" stripes
      for (let s = -1; s <= 1; s++) {
        c.beginPath();
        c.moveTo(hx + s * S * 0.1, hy - S * 0.36);
        c.lineTo(hx + s * S * 0.075, hy - S * 0.21);
        c.stroke();
      }

      // Cozy dorsal stripes on body cells
      cells.forEach(([x, y]) => {
        if (Math.hypot(x - anatomy.head[0], y - anatomy.head[1]) < 0.4) return;
        const px = (x - cx0) * S;
        const py = (y - cy0) * S;
        for (let k = -1; k <= 1; k++) {
          c.beginPath();
          c.moveTo(px - S * 0.24, py + k * S * 0.16 - S * 0.04);
          c.quadraticCurveTo(px, py + k * S * 0.16 + S * 0.04, px + S * 0.24, py + k * S * 0.16 - S * 0.04);
          c.stroke();
        }
      });
    } else if (piece.type === 'kitten') {
      // Soft peach cheek/belly glow + classic tiny orange tabby forehead stripes
      c.fillStyle = pal.furLight;
      c.beginPath();
      c.ellipse(0, S * 0.14, S * 0.26, S * 0.18, 0, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = pal.stripe;
      c.lineCap = 'round';
      c.lineWidth = Math.max(2.5, S * 0.048);
      for (let s = -1; s <= 1; s++) {
        c.beginPath();
        c.moveTo(s * S * 0.11, -S * 0.37);
        c.lineTo(s * S * 0.08, -S * 0.23);
        c.stroke();
      }
      // Side cheek tabby ticks
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(side * S * 0.37, -S * 0.03);
        c.lineTo(side * S * 0.27, 0);
        c.moveTo(side * S * 0.37, S * 0.07);
        c.lineTo(side * S * 0.27, S * 0.08);
        c.stroke();
      }
    } else if (piece.type === 'charcoal') {
      // Subtle lighter slate muzzle & soft plush gradient along curved body
      const hx = (anatomy.head[0] - cx0) * S;
      const hy = (anatomy.head[1] - cy0) * S;
      c.fillStyle = pal.furLight;
      c.beginPath();
      c.ellipse(hx, hy + S * 0.13, S * 0.22, S * 0.15, 0, 0, Math.PI * 2);
      c.fill();

      // Gentle soft curved belly/side sheen (no harsh polka dots)
      const g = c.createRadialGradient(hx, hy, S * 0.2, hx, hy + S * 1.4, S * 2.2);
      g.addColorStop(0, 'rgba(130, 140, 165, 0.14)');
      g.addColorStop(1, 'rgba(20, 22, 30, 0.20)');
      c.fillStyle = g;
      c.fillRect(minX - 10, minY - 10, bw + 20, bh + 20);
    } else if (piece.type === 'black') {
      // Sleek plush midnight sheen along the long stretched back
      c.fillStyle = 'rgba(132, 140, 178, 0.13)';
      c.beginPath();
      c.ellipse(S * 0.15, -S * 0.18, S * 1.45, S * 0.13, 0, 0, Math.PI * 2);
      c.fill();
    } else if (piece.type === 'mochi') {
      // Warm Siamese toasted cocoa mask around face & tail end
      const hx = (anatomy.head[0] - cx0) * S;
      const hy = (anatomy.head[1] - cy0) * S;
      const maskGrad = c.createRadialGradient(hx, hy + S * 0.02, S * 0.04, hx, hy + S * 0.02, S * 0.34);
      maskGrad.addColorStop(0, 'rgba(142, 104, 82, 0.56)');
      maskGrad.addColorStop(0.7, 'rgba(142, 104, 82, 0.22)');
      maskGrad.addColorStop(1, 'rgba(142, 104, 82, 0)');
      c.fillStyle = maskGrad;
      c.beginPath();
      c.arc(hx, hy + S * 0.02, S * 0.36, 0, Math.PI * 2);
      c.fill();
    }

    // 3. Signature "Squishy Jelly" glossy specular highlights on upper cell lobes
    c.fillStyle = (piece.type === 'black' || piece.type === 'charcoal')
      ? 'rgba(255, 255, 255, 0.11)'
      : 'rgba(255, 255, 255, 0.26)';
    for (let i = 0; i < cells.length; i++) {
      const [x, y] = cells[i];
      const px = (x - cx0) * S;
      const py = (y - cy0) * S;
      c.beginPath();
      c.ellipse(px - S * 0.18, py - S * 0.26, S * 0.13, S * 0.048, -0.35, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();

    // Cute ear interiors & Siamese cocoa ear tips
    const ears = getEarTriangles(anatomy, piece, S);
    for (const ear of ears) {
      if (piece.type === 'mochi') {
        traceEarPath(c, ear);
        c.fillStyle = pal.point;
        c.fill();
      }
      // Inner soft pink ear triangle
      const cx = (ear.tip[0] + ear.base1[0] + ear.base2[0]) / 3;
      const cy = (ear.tip[1] + ear.base1[1] + ear.base2[1]) / 3;
      c.beginPath();
      c.moveTo(cx + (ear.tip[0] - cx) * 0.56, cy + (ear.tip[1] - cy) * 0.56);
      c.lineTo(cx + (ear.base1[0] - cx) * 0.52, cy + (ear.base1[1] - cy) * 0.52);
      c.lineTo(cx + (ear.base2[0] - cx) * 0.52, cy + (ear.base2[1] - cy) * 0.52);
      c.closePath();
      c.fillStyle = pal.earInner;
      c.fill();
    }

    // Tail tip details (toasted tip on mochi, stripes on tabby, pink toe beans on outstretched black cat paws)
    const tsX = (anatomy.tailStart[0] - cx0) * S;
    const tsY = (anatomy.tailStart[1] - cy0) * S;
    const tcX = (anatomy.tailCtrl[0] - cx0) * S + tailWag * S * 0.06;
    const tcY = (anatomy.tailCtrl[1] - cy0) * S + tailWag * S * 0.03;
    const teX = (anatomy.tailEnd[0] - cx0) * S + tailWag * S * 0.11;
    const teY = (anatomy.tailEnd[1] - cy0) * S + tailWag * S * 0.05;

    if (piece.type === 'mochi') {
      c.strokeStyle = pal.point;
      c.lineWidth = S * 0.145;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo((tsX + tcX + teX) / 3, (tsY + tcY + teY) / 3);
      c.quadraticCurveTo(tcX, tcY, teX, teY);
      c.stroke();
    } else if (piece.type === 'tabby') {
      c.strokeStyle = pal.stripe;
      c.lineWidth = Math.max(2, S * 0.036);
      c.lineCap = 'round';
      for (const t of [0.42, 0.72]) {
        const bx = (1 - t) * (1 - t) * tsX + 2 * (1 - t) * t * tcX + t * t * teX;
        const by = (1 - t) * (1 - t) * tsY + 2 * (1 - t) * t * tcY + t * t * teY;
        c.beginPath();
        c.arc(bx, by, S * 0.048, 0, Math.PI * 2);
        c.fillStyle = pal.stripe;
        c.fill();
      }
    }

    // Cute tiny paw pads / tucked cozy chest paws
    if (piece.type === 'black') {
      c.fillStyle = 'rgba(235, 165, 178, 0.78)';
      for (const [pxu, pyu] of anatomy.silhouettePaws) {
        const px = (pxu - cx0) * S - S * 0.035;
        const py = (pyu - cy0) * S;
        c.beginPath();
        c.arc(px, py, S * 0.034, 0, Math.PI * 2);
        c.fill();
      }
    } else if (piece.type === 'kitten') {
      c.fillStyle = 'rgba(255, 224, 198, 0.85)';
      for (const [pxu, pyu] of anatomy.silhouettePaws) {
        const px = (pxu - cx0) * S;
        const py = (pyu - cy0) * S + S * 0.01;
        c.beginPath();
        c.ellipse(px, py, S * 0.06, S * 0.042, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    if (anatomy.tuckedPaws.length > 0 && piece.type !== 'calico') {
      for (const [pxu, pyu] of anatomy.tuckedPaws) {
        const px = (pxu - cx0) * S;
        const py = (pyu - cy0) * S;
        c.fillStyle = piece.type === 'mochi' ? pal.point : pal.furLight;
        c.strokeStyle = pal.ink;
        c.lineWidth = Math.max(1.5, S * 0.024);
        c.beginPath();
        c.ellipse(px, py, S * 0.11, S * 0.072, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
    }

    // Calico Cat's signature cute sky-blue bib/scarf + tiny golden bell!
    if (piece.type === 'calico') {
      const hx = (anatomy.head[0] - cx0) * S;
      const hy = (anatomy.head[1] - cy0) * S;
      const hs = anatomy.headScale;
      const bibY = hy + S * 0.26 * hs;
      const bibW = S * 0.33 * hs;
      const bibH = S * 0.23 * hs;

      // Soft bib shadow
      c.fillStyle = 'rgba(72, 52, 42, 0.14)';
      c.beginPath();
      c.moveTo(hx - bibW, bibY + 2);
      c.quadraticCurveTo(hx, bibY + bibH * 1.45, hx + bibW, bibY + 2);
      c.quadraticCurveTo(hx, bibY + bibH * 0.35, hx - bibW, bibY + 2);
      c.fill();

      // Sky-blue scarf/bib
      c.fillStyle = pal.bib;
      c.strokeStyle = '#4B8BB5';
      c.lineWidth = Math.max(1.8, S * 0.028);
      c.beginPath();
      c.moveTo(hx - bibW, bibY);
      c.quadraticCurveTo(hx, bibY + bibH * 1.38, hx + bibW, bibY);
      c.quadraticCurveTo(hx, bibY + bibH * 0.28, hx - bibW, bibY);
      c.closePath();
      c.fill();
      c.stroke();

      // Cute white dashed stitch detail along the bib curve
      c.save();
      c.strokeStyle = pal.bibTrim;
      c.lineWidth = 1.6;
      c.setLineDash([3.5, 3.5]);
      c.beginPath();
      c.moveTo(hx - bibW * 0.72, bibY + bibH * 0.28);
      c.quadraticCurveTo(hx, bibY + bibH * 1.05, hx + bibW * 0.72, bibY + bibH * 0.28);
      c.stroke();
      c.restore();

      // Little shining golden collar bell
      const bellY = bibY + bibH * 0.28;
      c.fillStyle = pal.bell;
      c.strokeStyle = '#B07D1E';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(hx, bellY, S * 0.068 * hs, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.fillStyle = '#FFF7D0';
      c.beginPath();
      c.arc(hx - S * 0.02 * hs, bellY - S * 0.02 * hs, S * 0.022 * hs, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawCatFace(c, piece, anatomy, pal, S) {
    const cx0 = piece.baseW * 0.5 - 0.5;
    const cy0 = piece.baseH * 0.5 - 0.5;
    const hx = (anatomy.head[0] - cx0) * S;
    const hy = (anatomy.head[1] - cy0) * S;
    const hs = anatomy.headScale;

    const eyeSpacing = S * 0.165 * hs;
    const eyeY = hy - S * 0.02 * hs;
    const eyeR = (piece.type === 'kitten' ? S * 0.092 : S * 0.068) * hs;

    const isHappy = state.won || piece.happyTimer > 0;
    const isWorried = piece.isInvalidHover || piece.startledTimer > 0;
    const isBlinking = piece.blinkProgress > 0.55;

    // Rosy pastel blush cheeks
    c.fillStyle = pal.cheek;
    c.beginPath();
    c.ellipse(hx - eyeSpacing * 1.38, eyeY + S * 0.1 * hs, S * 0.078 * hs, S * 0.046 * hs, 0, 0, Math.PI * 2);
    c.ellipse(hx + eyeSpacing * 1.38, eyeY + S * 0.1 * hs, S * 0.078 * hs, S * 0.046 * hs, 0, 0, Math.PI * 2);
    c.fill();

    // Eyes (expressive, blinking, cursor-tracking!)
    const lineCol = piece.type === 'black' || piece.type === 'charcoal' ? '#FFF6DE' : pal.ink;

    for (const side of [-1, 1]) {
      const ex = hx + side * eyeSpacing;
      const ey = eyeY;

      if (isWorried) {
        // Cute startled > < squint!
        c.strokeStyle = lineCol;
        c.lineWidth = Math.max(2.2, S * 0.036);
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(ex - side * eyeR * 0.7, ey - eyeR * 0.65);
        c.lineTo(ex + side * eyeR * 0.65, ey);
        c.lineTo(ex - side * eyeR * 0.7, ey + eyeR * 0.65);
        c.stroke();
      } else if (isHappy) {
        // Joyful purring ^ ^ curved happy eyes
        c.strokeStyle = lineCol;
        c.lineWidth = Math.max(2.4, S * 0.038);
        c.lineCap = 'round';
        c.beginPath();
        c.arc(ex, ey + eyeR * 0.35, eyeR * 0.92, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      } else if (isBlinking) {
        // Soft natural closed blink curve
        c.strokeStyle = lineCol;
        c.lineWidth = Math.max(2.1, S * 0.032);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(ex - eyeR * 0.85, ey + eyeR * 0.15);
        c.quadraticCurveTo(ex, ey + eyeR * 0.55, ex + eyeR * 0.85, ey + eyeR * 0.15);
        c.stroke();
      } else if (piece.type === 'tabby' && !piece.isDragging) {
        // Sleepy happy tabby eyes (gently smiling closed arcs with tiny cute peek!)
        c.strokeStyle = pal.eyeColor;
        c.lineWidth = Math.max(2.4, S * 0.036);
        c.lineCap = 'round';
        c.beginPath();
        c.arc(ex, ey + eyeR * 0.25, eyeR * 0.86, Math.PI * 1.14, Math.PI * 1.86);
        c.stroke();
      } else {
        // Full expressive cartoon eyes with dynamic tracking pupils!
        const lookDist = eyeR * 0.34;
        const px = ex + piece.pupilX * lookDist;
        const py = ey + piece.pupilY * lookDist;

        if (piece.type === 'black' || piece.type === 'charcoal') {
          // Glowing golden/amber iris + dark tracking pupil
          c.fillStyle = pal.eyeColor;
          c.beginPath();
          c.arc(ex, ey, eyeR * 1.05, 0, Math.PI * 2);
          c.fill();

          c.fillStyle = '#191820';
          c.beginPath();
          c.ellipse(px, py, eyeR * 0.52, eyeR * 0.68, 0, 0, Math.PI * 2);
          c.fill();

          // Glossy white eye highlight
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.arc(px - eyeR * 0.25, py - eyeR * 0.28, eyeR * 0.28, 0, Math.PI * 2);
          c.fill();
        } else {
          // Soft dark / blue glossy kawaii eyes
          c.fillStyle = pal.eyeColor;
          c.beginPath();
          c.arc(px, py, eyeR, 0, Math.PI * 2);
          c.fill();

          // Primary catchlight
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.arc(px - eyeR * 0.32, py - eyeR * 0.32, eyeR * 0.34, 0, Math.PI * 2);
          c.fill();

          // Extra sparkling catchlight for Tiny Orange Kitten & Mochi
          if (piece.type === 'kitten' || piece.type === 'mochi') {
            c.beginPath();
            c.arc(px + eyeR * 0.3, py + eyeR * 0.28, eyeR * 0.16, 0, Math.PI * 2);
            c.fill();
          }
        }

        // Slightly grumpy adorable eyebrows on the Dark Charcoal Cat (angled downward inward \ /)!
        if (piece.type === 'charcoal') {
          c.strokeStyle = '#232630';
          c.lineWidth = Math.max(2.6, S * 0.042);
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(ex - side * eyeR * 0.85, ey - eyeR * 0.58);
          c.lineTo(ex + side * eyeR * 0.92, ey - eyeR * 1.18);
          c.stroke();
        }
      }
    }

    // Tiny cute pink triangle nose
    const noseY = eyeY + S * 0.072 * hs;
    const nw = S * 0.044 * hs;
    c.fillStyle = pal.nose;
    c.beginPath();
    c.moveTo(hx - nw, noseY - nw * 0.45);
    c.lineTo(hx + nw, noseY - nw * 0.45);
    c.lineTo(hx, noseY + nw * 0.72);
    c.closePath();
    c.fill();

    // Expressive cute cat mouth ("w" smile, tiny pout for charcoal, or ":o" if dragged!)
    const mouthCol = piece.type === 'black' || piece.type === 'charcoal' ? '#E9D9D0' : pal.ink;
    c.strokeStyle = mouthCol;
    c.lineWidth = Math.max(1.7, S * 0.025);
    c.lineCap = 'round';
    c.lineJoin = 'round';

    const my = noseY + nw * 0.85;
    if (isWorried) {
      c.beginPath();
      c.arc(hx, my + nw * 0.65, nw * 0.65, 0, Math.PI * 2);
      c.stroke();
    } else if (piece.type === 'charcoal' && !isHappy) {
      // Slightly grumpy cute tiny upside-down curve
      c.beginPath();
      c.moveTo(hx - nw * 1.15, my + nw * 0.75);
      c.quadraticCurveTo(hx, my - nw * 0.25, hx + nw * 1.15, my + nw * 0.75);
      c.stroke();
    } else {
      // Classic adorable ":3" cat smile
      c.beginPath();
      c.moveTo(hx - nw * 1.45, my + nw * 0.3);
      c.quadraticCurveTo(hx - nw * 0.7, my + nw * 1.25, hx, my + nw * 0.12);
      c.quadraticCurveTo(hx + nw * 0.7, my + nw * 1.25, hx + nw * 1.45, my + nw * 0.3);
      c.stroke();
    }

    // Delicate hand-drawn whiskers
    const whiskerCol = piece.type === 'black' ? 'rgba(240, 232, 224, 0.46)' : 'rgba(78, 58, 48, 0.36)';
    c.strokeStyle = whiskerCol;
    c.lineWidth = Math.max(1.2, S * 0.017);
    c.lineCap = 'round';
    for (const side of [-1, 1]) {
      const wx1 = hx + side * S * 0.24 * hs;
      const wx2 = hx + side * S * 0.41 * hs;
      c.beginPath();
      c.moveTo(wx1, noseY + S * 0.01 * hs);
      c.lineTo(wx2, noseY - S * 0.03 * hs);
      c.moveTo(wx1, noseY + S * 0.065 * hs);
      c.lineTo(wx2, noseY + S * 0.085 * hs);
      c.stroke();
    }
  }

  // Red diagonal-striped warning overlay clipped cleanly to the cat's silhouette
  function drawInvalidOverlay(c, piece, S) {
    c.save();
    c.beginPath();
    traceUnifiedBodyCells(c, piece, S);
    c.clip('nonzero');

    const minX = -piece.baseW * 0.5 * S - 20;
    const minY = -piece.baseH * 0.5 * S - 20;
    const span = (piece.baseW + piece.baseH) * S + 40;

    // Warm translucent red tint
    c.fillStyle = 'rgba(232, 62, 62, 0.34)';
    c.fillRect(minX, minY, span, span);

    // Animated seamless diagonal red warning stripes
    const stripeSpacing = 17;
    const scroll = (state.time * 28) % stripeSpacing;
    c.strokeStyle = 'rgba(225, 42, 48, 0.66)';
    c.lineWidth = 7;

    for (let d = -span; d < span * 2; d += stripeSpacing) {
      c.beginPath();
      c.moveTo(minX + d + scroll, minY);
      c.lineTo(minX + d + scroll - span, minY + span);
      c.stroke();
    }

    c.restore();
  }

  // Subtle cozy fixed-anchor cushion / tiny snoozing Zzz indicator
  function drawFixedAnchorDecor(c, piece, S) {
    if (!piece.fixed || state.won) return;

    // Gentle tiny floating "z" near top-right of fixed Calico cat so players know she's tucked in!
    const bx = piece.posX.x + piece.getBounds(piece.rotation).w * S * 0.32;
    const by = piece.posY.x - piece.getBounds(piece.rotation).h * S * 0.38;

    c.save();
    for (let i = 0; i < 2; i++) {
      const cycle = (state.time * 0.45 + i * 0.5) % 1;
      const alpha = Math.sin(cycle * Math.PI) * 0.62;
      const zx = bx + cycle * 12 + Math.sin(cycle * 5 + i) * 3;
      const zy = by - cycle * 18;
      c.fillStyle = `rgba(116, 76, 66, ${alpha})`;
      c.font = `800 ${Math.round(10 + cycle * 4)}px "SF Pro Rounded", "Nunito", sans-serif`;
      c.fillText('z', zx, zy);
    }
    c.restore();
  }

  function drawCatPiece(piece) {
    const S = state.cellSize;
    const pal = CAT_PALETTES[piece.type] || CAT_PALETTES.calico;
    const anatomy = getCatAnatomy(piece);
    const ears = getEarTriangles(anatomy, piece, S);

    // Alive idle breathing & joyful synchronized purr wiggle on win!
    const breath = 1 + Math.sin(state.time * 2.3 + piece.breathPhase) * 0.015;
    let winWiggle = 0;
    let winSquishX = 1;
    let winSquishY = 1;
    let winJumpY = 0;

    if (state.won) {
      const pulse = Math.sin(state.time * 7.2 + piece.id * 0.45);
      winWiggle = Math.sin(state.time * 6.5 + piece.id * 0.6) * 0.045;
      winSquishX = 1 + pulse * 0.055;
      winSquishY = 1 - pulse * 0.055;
      winJumpY = -Math.abs(Math.sin(state.time * 4.2 + piece.id * 0.5)) * 4.5;
    }

    // Gentle hint pulse if this cat is hinted
    let hintBoost = 1;
    if (state.hint && state.hint.pieceId === piece.id) {
      hintBoost = 1 + Math.sin(state.time * 7.5) * 0.045;
    }

    const tailSpeed = state.won ? 9.0 : (piece.isDragging ? 6.5 : 2.2);
    const tailAmp = state.won ? 1.5 : (piece.isDragging ? 1.2 : 0.7);
    const tailWag = Math.sin(state.time * tailSpeed + piece.tailPhase) * tailAmp;

    const scale = piece.baseScale.x * hintBoost;
    const sx = Math.max(0.62, Math.min(1.42, piece.scaleX.x * breath * winSquishX));
    const sy = Math.max(0.62, Math.min(1.42, piece.scaleY.x * (2 - breath) * winSquishY));

    const restingTilt = piece.placed || piece.isDragging ? 0 : piece.homeTilt;
    const rot = piece.angle.x + piece.wobbleAngle.x + restingTilt + winWiggle;

    const liftAmt = piece.lift.x;
    const drawX = piece.posX.x + piece.nudgeX.x;
    const drawY = piece.posY.x + piece.nudgeY.x - liftAmt * 7 + winJumpY;

    const outlineW = Math.max(8.5, S * 0.145);
    const inkW = Math.max(3.6, S * 0.058);

    ctx.save();
    ctx.translate(drawX, drawY);

    // Apply velocity-driven jelly shear BEFORE piece rotation so jiggle tracks screen motion!
    const shX = Math.max(-0.22, Math.min(0.22, piece.skewX.x));
    const shY = Math.max(-0.22, Math.min(0.22, piece.skewY.x));
    ctx.transform(1, shY, shX, 1, 0, 0);

    // Pass 1: Soft grounded/lifted drop shadow (screen-space offset)
    const shOffX = 3 + liftAmt * 8;
    const shOffY = 5 + liftAmt * 14;
    ctx.save();
    ctx.translate(shOffX, shOffY);
    ctx.rotate(rot);
    ctx.scale(scale * sx, scale * sy);
    const shAlpha = piece.isDragging ? 0.17 : 0.19;
    const shCol = `rgba(92, 54, 34, ${shAlpha})`;
    drawSilhouettePass(ctx, piece, anatomy, ears, S, tailWag, 'strokeAndFill', shCol, shCol, outlineW + liftAmt * 3);
    ctx.restore();

    // Rotate & squash-stretch for the cat itself
    ctx.rotate(rot);
    ctx.scale(scale * sx, scale * sy);

    // Hint golden aura if this piece is highlighted by Hint
    if (state.hint && state.hint.pieceId === piece.id) {
      const glowCol = state.hint.mode === 'remove'
        ? 'rgba(246, 134, 86, 0.55)'
        : 'rgba(255, 206, 86, 0.62)';
      drawSilhouettePass(ctx, piece, anatomy, ears, S, tailWag, 'strokeOnly', glowCol, glowCol, outlineW + 10);
    }

    // Pass 2: Thick soft white sticker-like outline around the entire cat!
    const stickerCol = piece.fixed ? '#FFFBF3' : '#FFFDF9';
    drawSilhouettePass(ctx, piece, anatomy, ears, S, tailWag, 'strokeAndFill', stickerCol, stickerCol, outlineW);

    // Pass 3: Hand-drawn dark cartoon ink line hugging the outer silhouette
    drawSilhouettePass(ctx, piece, anatomy, ears, S, tailWag, 'strokeOnly', pal.ink, pal.ink, inkW);

    // Pass 4: Seamless base fur fill (eliminates all internal cell/ear/paw seams!)
    drawSilhouettePass(ctx, piece, anatomy, ears, S, tailWag, 'fillOnly', pal.fur, pal.fur, 0);

    // Pass 5: Clipped fur patterns, tabby stripes, calico patches, jelly specular shine & blue bib!
    drawFurMarkings(ctx, piece, anatomy, pal, S, tailWag);

    // Pass 6: Red diagonal-striped warning overlay if hovered over invalid placement!
    if (piece.isInvalidHover) {
      drawInvalidOverlay(ctx, piece, S);
    }

    // Pass 7: Expressive cartoon eyes, cheeks, nose, mouth & whiskers (always clearly legible!)
    drawCatFace(ctx, piece, anatomy, pal, S);

    ctx.restore();

    // Subtle fixed-anchor snooze indicator
    drawFixedAnchorDecor(ctx, piece, S);
  }

  // =========================================================================
  // 11. GHOST PREVIEW & HINT OVERLAY ON THE GRID
  // =========================================================================
  function drawGridGhost(cells, gx, gy, style) {
    const S = state.cellSize;
    const pad = 4;
    const rad = Math.max(9, S * 0.18);

    ctx.save();
    for (let i = 0; i < cells.length; i++) {
      const cx = gx + cells[i][0];
      const cy = gy + cells[i][1];
      if (cx < 0 || cx >= state.cols || cy < 0 || cy >= state.rows) continue;

      const x = state.gridX + cx * S + pad;
      const y = state.gridY + cy * S + pad;
      const w = S - pad * 2;

      roundRectPath(ctx, x, y, w, w, rad);
      if (style === 'valid') {
        ctx.fillStyle = 'rgba(255, 253, 248, 0.48)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
      } else if (style === 'invalid') {
        ctx.fillStyle = 'rgba(232, 74, 74, 0.28)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(220, 52, 52, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([]);
        ctx.stroke();
      } else if (style === 'hint') {
        const pulse = 0.55 + 0.45 * Math.sin(state.time * 6);
        ctx.fillStyle = `rgba(255, 224, 118, ${0.30 + pulse * 0.24})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 245, 194, ${0.75 + pulse * 0.25})`;
        ctx.lineWidth = 3.2;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -state.time * 18;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // =========================================================================
  // 12. JOYFUL CELEBRATION PARTICLES (HEARTS, SPARKLES & CONFETTI)
  // =========================================================================
  function spawnSnapSparkles(piece) {
    const cells = piece.getCells(piece.rotation);
    const S = state.cellSize;
    for (let i = 0; i < cells.length; i++) {
      const cx = state.gridX + (piece.gridX + cells[i][0] + 0.5) * S;
      const cy = state.gridY + (piece.gridY + cells[i][1] + 0.5) * S;
      for (let k = 0; k < 2; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 45;
        state.particles.push({
          kind: 'sparkle',
          x: cx + (Math.random() - 0.5) * S * 0.45,
          y: cy + (Math.random() - 0.5) * S * 0.45,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          size: 4 + Math.random() * 4.5,
          color: k === 0 ? '#FFFDF6' : '#FFE08A',
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 5,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25
        });
      }
    }
  }

  function spawnWinBurst() {
    const cx = state.gridX + state.gridW * 0.5;
    const cy = state.gridY + state.gridH * 0.5;
    const colors = ['#FF8DA1', '#FFD166', '#8FD3F4', '#B8E0A8', '#FFA87A', '#FFF4DC'];

    for (let i = 0; i < 48; i++) {
      const isHeart = i % 3 === 0;
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.15;
      const spd = 110 + Math.random() * 240;
      state.particles.push({
        kind: isHeart ? 'heart' : 'confetti',
        x: cx + (Math.random() - 0.5) * state.gridW * 0.9,
        y: cy + (Math.random() - 0.5) * state.gridH * 0.65,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: isHeart ? (9 + Math.random() * 7) : (6 + Math.random() * 5),
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6.5,
        life: 0,
        maxLife: 1.6 + Math.random() * 1.2
      });
    }
  }

  function spawnAmbientPurrHeart() {
    if (state.pieces.length === 0) return;
    const p = state.pieces[Math.floor(Math.random() * state.pieces.length)];
    state.particles.push({
      kind: 'heart',
      x: p.posX.x + (Math.random() - 0.5) * state.cellSize * 0.65,
      y: p.posY.x - state.cellSize * 0.28,
      vx: (Math.random() - 0.5) * 24,
      vy: -42 - Math.random() * 30,
      size: 7 + Math.random() * 5,
      color: Math.random() < 0.5 ? '#FF879C' : '#FFB0BE',
      rot: (Math.random() - 0.5) * 0.35,
      vrot: (Math.random() - 0.5) * 1.2,
      life: 0,
      maxLife: 1.3 + Math.random() * 0.6
    });
  }

  function drawHeart(c, x, y, size, rot, color, alpha) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    const s = size * 0.5;
    c.beginPath();
    c.moveTo(0, s * 0.7);
    c.bezierCurveTo(-s * 1.3, -s * 0.1, -s * 1.1, -s * 1.25, 0, -s * 0.45);
    c.bezierCurveTo(s * 1.1, -s * 1.25, s * 1.3, -s * 0.1, 0, s * 0.7);
    c.closePath();
    c.fill();
    c.restore();
  }

  function updateAndDrawParticles(dt) {
    if (state.won && Math.random() < dt * 5.2) {
      spawnAmbientPurrHeart();
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        state.particles.splice(i, 1);
        continue;
      }

      const progress = pt.life / pt.maxLife;
      const alpha = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85;

      if (pt.kind === 'confetti') {
        pt.vy += 210 * dt;
        pt.vx *= 0.985;
      } else if (pt.kind === 'heart') {
        pt.vy -= 14 * dt; // Float gently upward!
        pt.vx += Math.sin(state.time * 4 + i) * 12 * dt;
      } else {
        pt.vx *= 0.94;
        pt.vy *= 0.94;
      }

      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vrot * dt;

      if (pt.kind === 'heart') {
        drawHeart(ctx, pt.x, pt.y, pt.size * (0.85 + 0.25 * Math.sin(progress * Math.PI)), pt.rot, pt.color, alpha);
      } else if (pt.kind === 'confetti') {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size * 0.55, -pt.size * 0.32, pt.size * 1.1, pt.size * 0.64);
        ctx.restore();
      } else {
        // 4-point cozy sparkle star
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        const r = pt.size;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.32, Math.sin(a + Math.PI / 4) * r * 0.32);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // =========================================================================
  // 13. GAMEPLAY LOGIC: VALIDATION, SNAPPING, NEIGHBORS, WIN, HINTS
  // =========================================================================
  function getOccupiedMap(excludePieceId = -1) {
    const map = new Map();
    for (const p of state.pieces) {
      if (!p.placed || p.id === excludePieceId) continue;
      const cells = p.getCells(p.rotation);
      for (let i = 0; i < cells.length; i++) {
        map.set(`${p.gridX + cells[i][0]},${p.gridY + cells[i][1]}`, p);
      }
    }
    return map;
  }

  function evaluateGridPlacement(piece, gx, gy, rot = piece.rotation) {
    const cells = piece.getCells(rot);
    const occupied = getOccupiedMap(piece.id);
    let valid = true;
    const conflicts = [];

    for (let i = 0; i < cells.length; i++) {
      const cx = gx + cells[i][0];
      const cy = gy + cells[i][1];
      if (cx < 0 || cx >= state.cols || cy < 0 || cy >= state.rows) {
        valid = false;
      } else if (occupied.has(`${cx},${cy}`)) {
        valid = false;
        conflicts.push([cx, cy]);
      }
    }
    return { gx, gy, valid, cells, conflicts };
  }

  function computeHoverSnap(piece) {
    const S = state.cellSize;
    const b = piece.getBounds(piece.rotation);
    const topLeftX = piece.posX.target - (b.w * S) * 0.5;
    const topLeftY = piece.posY.target - (b.h * S) * 0.5;

    // Check if dragged piece overlaps the grid footprint (with forgiving margin)
    const margin = S * 0.48;
    const overlapsGrid =
      topLeftX + b.w * S > state.gridX - margin &&
      topLeftX < state.gridX + state.gridW + margin &&
      topLeftY + b.h * S > state.gridY - margin &&
      topLeftY < state.gridY + state.gridH + margin;

    if (!overlapsGrid) return null;

    const gx = Math.round((topLeftX - state.gridX) / S);
    const gy = Math.round((topLeftY - state.gridY) / S);
    return evaluateGridPlacement(piece, gx, gy, piece.rotation);
  }

  function nudgeAdjacentCats(placedPiece) {
    const placedCells = placedPiece
      .getCells(placedPiece.rotation)
      .map(([x, y]) => [placedPiece.gridX + x, placedPiece.gridY + y]);

    const occupied = getOccupiedMap(placedPiece.id);
    const neighborDirs = new Map();
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    for (const [cx, cy] of placedCells) {
      for (const [dx, dy] of dirs) {
        const other = occupied.get(`${cx + dx},${cy + dy}`);
        if (other) {
          if (!neighborDirs.has(other)) neighborDirs.set(other, { x: 0, y: 0 });
          const acc = neighborDirs.get(other);
          acc.x += dx;
          acc.y += dy;
        }
      }
    }

    for (const [other, vec] of neighborDirs.entries()) {
      other.triggerNeighborNudge(vec.x, vec.y);
    }
  }

  function checkWinCondition() {
    const occupied = getOccupiedMap(-1);
    if (occupied.size !== state.cols * state.rows) return;
    if (!state.pieces.every((p) => p.placed)) return;

    state.won = true;
    state.winTimer = 0;
    state.hint = null;

    // Make every cat give a joyful little synchronized pop!
    state.pieces.forEach((p, idx) => {
      p.scaleX.impulse(1.8 + idx * 0.1);
      p.scaleY.impulse(-1.5 - idx * 0.1);
      p.happyTimer = 999;
    });

    sound.playWin();
    spawnWinBurst();

    const isLast = state.levelIndex === LEVELS.length - 1;
    winHeading.textContent = isLast ? 'All Cats Tucked In!' : 'Purr-fect!';
    winSubtext.textContent = isLast
      ? 'You mastered every cozy rug! The whole cat family is purring.'
      : `Level ${state.levelIndex + 1} complete — every squishy cat fits just right!`;
    nextLevelLabel.textContent = isLast ? 'Play Again' : 'Next Level';

    setTimeout(() => {
      if (state.won) {
        if (hudBottom) hudBottom.classList.add('dimmed');
        winOverlay.classList.remove('hidden');
      }
    }, 420);
  }

  function triggerHint() {
    if (state.won) return;
    sound.playHint();

    // 1. Try completing from the player's current placed cats!
    const solFromCurrent = solveBoard(state.cols, state.rows, state.pieces, true);
    if (solFromCurrent) {
      // Pick one unplaced cat (prefer largest unplaced piece so hint is super clarifying)
      const unplaced = state.pieces
        .filter((p) => !p.placed && solFromCurrent[p.id])
        .sort((a, b) => b.baseCells.length - a.baseCells.length);

      if (unplaced.length > 0) {
        const pick = unplaced[0];
        const target = solFromCurrent[pick.id];
        state.hint = {
          pieceId: pick.id,
          gridX: target.gridX,
          gridY: target.gridY,
          rotation: target.rotation,
          cells: target.cells,
          timer: 7.0,
          mode: 'place'
        };
        pick.scaleX.impulse(2.0);
        pick.scaleY.impulse(-1.6);
        showToast(`Try placing ${pick.name} in the glowing spot!`);
        return;
      }
    }

    // 2. Dead-end state: solve from fixed anchors only and suggest lifting a misplaced cat
    const solClean = solveBoard(state.cols, state.rows, state.pieces, false);
    if (solClean) {
      const placedMovable = state.pieces.filter((p) => p.placed && !p.fixed);
      let culprit = placedMovable[0];
      for (const p of placedMovable) {
        const target = solClean[p.id];
        if (!target || p.gridX !== target.gridX || p.gridY !== target.gridY || p.rotation !== target.rotation) {
          culprit = p;
          break;
        }
      }
      if (culprit) {
        const target = solClean[culprit.id];
        state.hint = {
          pieceId: culprit.id,
          gridX: target.gridX,
          gridY: target.gridY,
          rotation: target.rotation,
          cells: target.cells,
          timer: 7.0,
          mode: 'remove'
        };
        culprit.wobbleAngle.impulse(4.2);
        showToast(`Almost! Try moving ${culprit.name} to the glowing spot.`);
      }
    }
  }

  // =========================================================================
  // 14. HIT-TESTING & POINTER / KEYBOARD / TOUCH INPUT
  // =========================================================================
  function hitTestPiece(px, py) {
    // Check highest z-order first
    const ordered = state.pieces.slice().sort((a, b) => b.zIndex - a.zIndex);
    const S = state.cellSize;

    for (const p of ordered) {
      const scale = p.baseScale.x;
      const dx = px - (p.posX.x + p.nudgeX.x);
      const dy = py - (p.posY.x + p.nudgeY.x);

      // Transform pointer into piece's local unrotated space
      const cos = Math.cos(-p.angle.x);
      const sin = Math.sin(-p.angle.x);
      const lx = (dx * cos - dy * sin) / scale;
      const ly = (dx * sin + dy * cos) / scale;

      const cx0 = p.baseW * 0.5 - 0.5;
      const cy0 = p.baseH * 0.5 - 0.5;
      const half = S * 0.54; // Slightly generous padding for effortless touch grab

      for (let i = 0; i < p.baseCells.length; i++) {
        const [cx, cy] = p.baseCells[i];
        const cellX = (cx - cx0) * S;
        const cellY = (cy - cy0) * S;
        if (Math.abs(lx - cellX) <= half && Math.abs(ly - cellY) <= half) {
          return p;
        }
      }
    }
    return null;
  }

  function rotatePieceCW(piece) {
    if (!piece || piece.fixed || state.won) return;

    const newRot = (piece.rotation + 1) % 4;
    piece.rotation = newRot;
    piece.angle.target += Math.PI * 0.5;
    piece.triggerRotateSquish();
    sound.playRotate();

    if (piece.isDragging) {
      // Rotate grab offset smoothly so the cat pivots cleanly around your cursor!
      const ox = piece.grabOffsetX;
      const oy = piece.grabOffsetY;
      piece.grabOffsetX = -oy;
      piece.grabOffsetY = ox;
      piece.posX.target = state.pointerX - piece.grabOffsetX;
      piece.posY.target = state.pointerY - piece.grabOffsetY;
      state.hoverSnap = computeHoverSnap(piece);
      piece.isInvalidHover = !!(state.hoverSnap && !state.hoverSnap.valid);
    } else if (piece.placed) {
      // Rotating a placed cat in-place: validate or pop back to floor
      const oldBounds = piece.getBounds((newRot + 3) % 4);
      const newBounds = piece.getBounds(newRot);
      const newGx = Math.round(piece.gridX + (oldBounds.w - newBounds.w) * 0.5);
      const newGy = Math.round(piece.gridY + (oldBounds.h - newBounds.h) * 0.5);
      const evalRes = evaluateGridPlacement(piece, newGx, newGy, newRot);
      if (evalRes.valid) {
        piece.gridX = newGx;
        piece.gridY = newGy;
        const c = gridCenterForPiece(piece, newGx, newGy, newRot);
        piece.posX.target = c.x;
        piece.posY.target = c.y;
        nudgeAdjacentCats(piece);
        checkWinCondition();
      } else {
        // Doesn't fit rotated here -> gently pop it back to its floor spot!
        piece.placed = false;
        piece.posX.target = piece.homeX;
        piece.posY.target = piece.homeY;
        piece.baseScale.target = state.trayScale;
        piece.triggerRejectBounce();
      }
    } else {
      // Floor cat: keep nicely within screen bounds after rotation
      const S = state.cellSize * state.trayScale;
      const b = piece.getBounds(piece.rotation);
      const halfW = b.w * S * 0.5 + 14;
      const halfH = b.h * S * 0.5 + 14;
      piece.homeX = Math.max(halfW, Math.min(state.width - halfW, piece.homeX));
      piece.homeY = Math.max(72 + halfH, Math.min(state.height - 54 - halfH, piece.homeY));
      piece.posX.target = piece.homeX;
      piece.posY.target = piece.homeY;
    }
  }

  function startDrag(piece, px, py, pointerId, isTouch) {
    state.activePointerId = pointerId;
    state.draggedPiece = piece;
    state.dragStartX = px;
    state.dragStartY = py;
    state.dragMoved = false;

    piece.prevPlaced = piece.placed;
    piece.prevGridX = piece.gridX;
    piece.prevGridY = piece.gridY;
    piece.prevRotation = piece.rotation;

    piece.placed = false;
    piece.isDragging = true;
    piece.zIndex = ++state.zCounter;

    // Slight helpful thumb offset on touch devices so fingers don't hide tiny kittens
    const touchLift = isTouch ? 18 : 0;
    piece.grabOffsetX = (px - piece.posX.x) * 0.65;
    piece.grabOffsetY = (py - piece.posY.x) * 0.65 + touchLift;

    piece.posX.target = px - piece.grabOffsetX;
    piece.posY.target = py - piece.grabOffsetY;
    piece.triggerPickupSquish();
    sound.playPickup();

    state.hoverSnap = computeHoverSnap(piece);
    piece.isInvalidHover = !!(state.hoverSnap && !state.hoverSnap.valid);
  }

  function finishDrag() {
    const piece = state.draggedPiece;
    if (!piece) return;

    piece.isDragging = false;
    piece.isInvalidHover = false;
    state.draggedPiece = null;
    state.activePointerId = null;

    // Check if this was a crisp tap (not a real drag) -> enable smooth double-tap rotate!
    const now = performance.now();
    if (!state.dragMoved) {
      // Restore placement before applying double-tap check
      if (piece.prevPlaced) {
        piece.placed = true;
        piece.gridX = piece.prevGridX;
        piece.gridY = piece.prevGridY;
        const c = gridCenterForPiece(piece, piece.gridX, piece.gridY, piece.rotation);
        piece.posX.target = c.x;
        piece.posY.target = c.y;
        piece.baseScale.target = 1.0;
      } else {
        piece.placed = false;
        piece.posX.target = piece.homeX;
        piece.posY.target = piece.homeY;
        piece.baseScale.target = state.trayScale;
      }
      piece.lift.target = 0;

      if (state.lastTapPieceId === piece.id && now - state.lastTapTime < 340) {
        state.lastTapPieceId = -1;
        state.lastTapTime = 0;
        rotatePieceCW(piece);
      } else {
        state.lastTapPieceId = piece.id;
        state.lastTapTime = now;
      }
      state.hoverSnap = null;
      return;
    }

    const snap = computeHoverSnap(piece);
    state.hoverSnap = null;

    if (snap && snap.valid) {
      // Valid placement! Snap smoothly into grid cells!
      piece.placed = true;
      piece.gridX = snap.gx;
      piece.gridY = snap.gy;
      const c = gridCenterForPiece(piece, snap.gx, snap.gy, piece.rotation);
      piece.posX.target = c.x;
      piece.posY.target = c.y;
      piece.triggerDropSquish();
      sound.playDropValid();
      spawnSnapSparkles(piece);
      nudgeAdjacentCats(piece);

      // Clear hint if it matched this piece
      if (state.hint && state.hint.pieceId === piece.id) {
        state.hint = null;
      }

      checkWinCondition();
    } else if (snap && !snap.valid) {
      // Invalid placement (overlap or out of bounds) -> bounce gently back!
      sound.playDropInvalid();
      piece.triggerRejectBounce();

      if (piece.prevPlaced) {
        // Check if previous spot is still open
        const prevEval = evaluateGridPlacement(piece, piece.prevGridX, piece.prevGridY, piece.prevRotation);
        if (prevEval.valid) {
          // Restore rotation smoothly
          const diff = ((piece.prevRotation - piece.rotation) % 4 + 4) % 4;
          piece.rotation = piece.prevRotation;
          if (diff === 1) piece.angle.target += Math.PI * 0.5;
          else if (diff === 2) piece.angle.target += Math.PI;
          else if (diff === 3) piece.angle.target -= Math.PI * 0.5;

          piece.placed = true;
          piece.gridX = piece.prevGridX;
          piece.gridY = piece.prevGridY;
          const c = gridCenterForPiece(piece, piece.gridX, piece.gridY, piece.rotation);
          piece.posX.target = c.x;
          piece.posY.target = c.y;
          piece.lift.target = 0;
          piece.baseScale.target = 1.0;
          return;
        }
      }

      // Return to cozy floor slot
      piece.placed = false;
      piece.posX.target = piece.homeX;
      piece.posY.target = piece.homeY;
      piece.lift.target = 0;
      piece.baseScale.target = state.trayScale;
    } else {
      // Dropped outside the grid -> glide neatly back to its wooden floor spot
      piece.placed = false;
      piece.posX.target = piece.homeX;
      piece.posY.target = piece.homeY;
      piece.lift.target = 0;
      piece.baseScale.target = state.trayScale;
      piece.scaleX.impulse(1.8);
      piece.scaleY.impulse(-1.4);
      sound.playDropValid();
    }
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  canvas.addEventListener('pointerdown', (e) => {
    sound.ensureContext();
    const { x, y } = getCanvasCoords(e);
    state.pointerX = x;
    state.pointerY = y;
    state.pointerInside = true;

    // Right-click rotates dragged cat OR hovered cat!
    if (e.button === 2) {
      e.preventDefault();
      if (state.draggedPiece) {
        rotatePieceCW(state.draggedPiece);
      } else {
        const hit = hitTestPiece(x, y);
        if (hit && !hit.fixed) {
          rotatePieceCW(hit);
        } else if (hit && hit.fixed) {
          hit.wobbleAngle.impulse(3.5);
          sound.playPurrNudge();
          showToast(`${hit.name} is happily snoozing in place!`);
        }
      }
      return;
    }

    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (state.won) return;

    // Multi-touch second finger tap while dragging -> rotate dragged cat!
    if (state.draggedPiece && e.pointerId !== state.activePointerId) {
      rotatePieceCW(state.draggedPiece);
      return;
    }

    const hit = hitTestPiece(x, y);
    if (!hit) return;

    if (hit.fixed) {
      // Fixed anchor cat gives a cozy stubborn jelly wiggle & tiny purr!
      hit.scaleX.impulse(2.1);
      hit.scaleY.impulse(-1.7);
      hit.wobbleAngle.impulse(2.8);
      hit.happyTimer = 0.6;
      sound.playPurrNudge();
      showToast(`${hit.name} is already tucked in and snoozing!`);
      return;
    }

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}

    startDrag(hit, x, y, e.pointerId, e.pointerType === 'touch');
  });

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = getCanvasCoords(e);
    state.pointerX = x;
    state.pointerY = y;
    state.pointerInside = true;

    if (state.draggedPiece && e.pointerId === state.activePointerId) {
      if (Math.hypot(x - state.dragStartX, y - state.dragStartY) > 7) {
        state.dragMoved = true;
      }
      const p = state.draggedPiece;
      p.posX.target = x - p.grabOffsetX;
      p.posY.target = y - p.grabOffsetY;

      state.hoverSnap = computeHoverSnap(p);
      p.isInvalidHover = !!(state.hoverSnap && !state.hoverSnap.valid);
      canvas.style.cursor = 'grabbing';
    } else if (!state.won) {
      const hit = hitTestPiece(x, y);
      state.hoveredPiece = hit;
      if (hit && !hit.fixed) {
        canvas.style.cursor = 'grab';
      } else {
        canvas.style.cursor = 'default';
      }
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (state.draggedPiece && e.pointerId === state.activePointerId) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (_) {}
      finishDrag();
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('pointercancel', (e) => {
    if (state.draggedPiece && e.pointerId === state.activePointerId) {
      finishDrag();
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('pointerleave', () => {
    state.pointerInside = false;
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'KeyR' || e.code === 'Space') {
      if (state.draggedPiece) {
        e.preventDefault();
        rotatePieceCW(state.draggedPiece);
      } else if (state.hoveredPiece && !state.hoveredPiece.fixed) {
        e.preventDefault();
        rotatePieceCW(state.hoveredPiece);
      }
    } else if (e.code === 'KeyH') {
      triggerHint();
    }
  });

  // HUD Button bindings
  prevLevelBtn.addEventListener('click', () => {
    if (state.levelIndex > 0) {
      sound.playRotate();
      loadLevel(state.levelIndex - 1);
    }
  });

  nextLevelNavBtn.addEventListener('click', () => {
    if (state.levelIndex < LEVELS.length - 1) {
      sound.playRotate();
      loadLevel(state.levelIndex + 1);
    }
  });

  hintBtn.addEventListener('click', () => {
    triggerHint();
  });

  resetBtn.addEventListener('click', () => {
    sound.playRotate();
    loadLevel(state.levelIndex, true);
  });

  muteBtn.addEventListener('click', () => {
    const nextMuted = !sound.muted;
    sound.setMuted(nextMuted);
    muteBtn.setAttribute('aria-pressed', String(nextMuted));
    muteBtn.setAttribute('aria-label', nextMuted ? 'Unmute audio' : 'Mute audio');
    muteBtn.classList.toggle('muted', nextMuted);
    soundOnIcon.classList.toggle('hidden', nextMuted);
    soundOffIcon.classList.toggle('hidden', !nextMuted);
    if (!nextMuted) sound.playPickup();
  });

  replayLevelBtn.addEventListener('click', () => {
    sound.playRotate();
    loadLevel(state.levelIndex, true);
  });

  nextLevelBtn.addEventListener('click', () => {
    sound.playPickup();
    const nextIdx = (state.levelIndex + 1) % LEVELS.length;
    loadLevel(nextIdx, true);
  });

  window.addEventListener('resize', () => {
    computeLayout();
    for (const p of state.pieces) {
      if (p.placed) {
        const c = gridCenterForPiece(p, p.gridX, p.gridY, p.rotation);
        p.posX.snap(c.x);
        p.posY.snap(c.y);
      } else if (!p.isDragging) {
        p.posX.snap(p.homeX);
        p.posY.snap(p.homeY);
        p.baseScale.snap(state.trayScale);
      }
    }
  });

  // =========================================================================
  // 15. PHYSICS STEP & EYE TRACKING UPDATE
  // =========================================================================
  function updatePhysics(dt) {
    state.time += dt;
    if (state.won) state.winTimer += dt;

    if (state.hint) {
      state.hint.timer -= dt;
      if (state.hint.timer <= 0) state.hint = null;
    }

    const S = state.cellSize;

    for (const p of state.pieces) {
      p.prevX = p.posX.x;
      p.prevY = p.posY.x;

      // Slightly snappier follow when dragging, smooth glide when settling
      p.posX.stiffness = p.isDragging ? 380 : 250;
      p.posY.stiffness = p.isDragging ? 380 : 250;
      p.posX.damping = p.isDragging ? 26 : 20;
      p.posY.damping = p.isDragging ? 26 : 20;

      p.posX.step(dt);
      p.posY.step(dt);
      p.angle.step(dt);
      p.scaleX.step(dt);
      p.scaleY.step(dt);
      p.baseScale.step(dt);
      p.lift.step(dt);
      p.nudgeX.step(dt);
      p.nudgeY.step(dt);

      // Compute velocity for juicy velocity-based jelly shear & wobble!
      const vx = (p.posX.x - p.prevX) / Math.max(dt, 0.001);
      const vy = (p.posY.x - p.prevY) / Math.max(dt, 0.001);
      p.vx = vx;
      p.vy = vy;

      if (p.isDragging) {
        p.skewX.target = Math.max(-0.18, Math.min(0.18, vx * 0.00018));
        p.skewY.target = Math.max(-0.14, Math.min(0.14, vy * 0.00014));
        p.wobbleAngle.target = Math.max(-0.15, Math.min(0.15, vx * 0.00016));
      } else {
        p.skewX.target = 0;
        p.skewY.target = 0;
        p.wobbleAngle.target = 0;
      }

      p.skewX.step(dt);
      p.skewY.step(dt);
      p.wobbleAngle.step(dt);

      // Timers
      if (p.happyTimer > 0 && !state.won) p.happyTimer = Math.max(0, p.happyTimer - dt);
      if (p.startledTimer > 0) p.startledTimer = Math.max(0, p.startledTimer - dt);

      // Natural blinking
      p.blinkTimer -= dt;
      if (p.blinkTimer <= 0) {
        p.blinkProgress += dt * 9.5;
        if (p.blinkProgress >= 1.5) {
          p.blinkProgress = 0;
          p.blinkTimer = 2.4 + Math.random() * 4.2;
        }
      }

      // Expressive eye tracking: look at dragged cat, nearby cursor, or neighboring cats!
      let targetWorldX = p.posX.x;
      let targetWorldY = p.posY.x;
      let hasTarget = false;

      if (state.draggedPiece && state.draggedPiece.id !== p.id) {
        targetWorldX = state.draggedPiece.posX.x;
        targetWorldY = state.draggedPiece.posY.x;
        hasTarget = true;
      } else if (state.pointerInside && !p.isDragging) {
        const dist = Math.hypot(state.pointerX - p.posX.x, state.pointerY - p.posY.x);
        if (dist < S * 4.2) {
          targetWorldX = state.pointerX;
          targetWorldY = state.pointerY;
          hasTarget = true;
        }
      }

      if (!hasTarget) {
        p.idleGazeTimer -= dt;
        if (p.idleGazeTimer <= 0) {
          p.idleGazeTimer = 2.2 + Math.random() * 3.4;
          // Glance at a nearby cat if available
          let nearest = null;
          let bestD = Infinity;
          for (const other of state.pieces) {
            if (other.id === p.id) continue;
            const d = Math.hypot(other.posX.x - p.posX.x, other.posY.x - p.posY.x);
            if (d < S * 3.2 && (Math.random() < 0.55 || d < bestD)) {
              bestD = d;
              nearest = other;
            }
          }
          if (nearest) {
            p.idleGazeX = nearest.posX.x;
            p.idleGazeY = nearest.posY.x;
          } else {
            p.idleGazeX = p.posX.x + (Math.random() - 0.5) * 80;
            p.idleGazeY = p.posY.x + (Math.random() - 0.5) * 80;
          }
        }
        targetWorldX = p.idleGazeX;
        targetWorldY = p.idleGazeY;
      }

      const dx = targetWorldX - p.posX.x;
      const dy = targetWorldY - p.posY.x;
      const dist = Math.hypot(dx, dy);

      let desiredPx = 0;
      let desiredPy = 0;
      if (dist > 6) {
        // Rotate world gaze vector into cat's local face orientation!
        const cos = Math.cos(-p.angle.x);
        const sin = Math.sin(-p.angle.x);
        const ldx = dx * cos - dy * sin;
        const ldy = dx * sin + dy * cos;
        const strength = Math.min(1, dist / (S * 1.4));
        desiredPx = (ldx / dist) * strength;
        desiredPy = (ldy / dist) * strength;
      }

      const eyeLerp = Math.min(1, dt * 10);
      p.pupilX += (desiredPx - p.pupilX) * eyeLerp;
      p.pupilY += (desiredPy - p.pupilY) * eyeLerp;
    }
  }

  // =========================================================================
  // 16. MAIN RENDER LOOP
  // =========================================================================
  function renderFrame() {
    if (state.bgDirty) {
      renderStaticBackground();
    }

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    // 1. Static cached wood floor + pastel coral chevron rug + crisp white grid
    ctx.drawImage(state.bgCanvas, 0, 0, state.width, state.height);

    // 2. Soft diagonal golden sunbeams cast across the wood floor & rug
    drawSunbeams('floor');

    // 3. Hint highlight cells on the grid (underneath cats)
    if (state.hint) {
      drawGridGhost(state.hint.cells, state.hint.gridX, state.hint.gridY, 'hint');
    }

    // 4. Translucent ghost preview while dragging a cat over the grid
    if (state.draggedPiece && state.hoverSnap) {
      const snap = state.hoverSnap;
      if (snap.valid) {
        drawGridGhost(snap.cells, snap.gx, snap.gy, 'valid');
      } else {
        drawGridGhost(snap.cells, snap.gx, snap.gy, 'invalid');
      }
    }

    // 5. Draw all squishy cats sorted by z-order (placed cats below unplaced, dragged cat on top)
    const drawOrder = state.pieces.slice().sort((a, b) => {
      if (a.isDragging !== b.isDragging) return a.isDragging ? 1 : -1;
      if (a.placed !== b.placed) return a.placed ? -1 : 1;
      return a.zIndex - b.zIndex;
    });

    for (const p of drawOrder) {
      drawCatPiece(p);
    }

    // 6. Subtle golden sunlit atmospheric veil + floating sunlit dust motes
    drawSunbeams('top');
  }

  let lastTimestamp = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.035, Math.max(0.001, (now - lastTimestamp) / 1000));
    lastTimestamp = now;

    updatePhysics(dt);
    renderFrame();
    updateAndDrawParticles(dt);

    requestAnimationFrame(gameLoop);
  }

  // Expose minimal read-only debug hook for automated level verification
  window.__JELLY_CATS__ = {
    getLevels: () => LEVELS,
    getState: () => ({
      levelIndex: state.levelIndex,
      cols: state.cols,
      rows: state.rows,
      won: state.won,
      pieces: state.pieces.map((p) => ({
        id: p.id,
        type: p.type,
        name: p.name,
        shape: p.shapeKey,
        fixed: p.fixed,
        placed: p.placed,
        gridX: p.gridX,
        gridY: p.gridY,
        rotation: p.rotation,
        posX: p.posX.x,
        posY: p.posY.x
      })),
      gridRect: { x: state.gridX, y: state.gridY, w: state.gridW, h: state.gridH, cellSize: state.cellSize }
    }),
    verifyAllLevels: () =>
      LEVELS.map((lvl, idx) => {
        const tmp = lvl.pieces.map((def, i) => new CatPiece(def, i));
        const sol = solveBoard(lvl.cols, lvl.rows, tmp, false);
        return { level: idx + 1, name: lvl.name, cols: lvl.cols, rows: lvl.rows, solvable: !!sol, solution: sol };
      })
  };

  // Boot the cozy room!
  initDustMotes();
  const params = new URLSearchParams(window.location.search || window.location.hash.replace(/^#/, ''));
  const startLvl = Math.max(1, Math.min(LEVELS.length, parseInt(params.get('level') || '1', 10) || 1)) - 1;
  loadLevel(startLvl, true);
  requestAnimationFrame(gameLoop);
})();
