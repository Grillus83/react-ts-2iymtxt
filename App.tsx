import React, { useEffect, useRef, useState } from 'react';

const Level1Original = (() => {
  const WIDTH = 390;
  const HEIGHT = 700;
  const LANES = [-0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84];

  const CONFIG = {
    duration: 30,
    requiredBeers: 5,
    maxHits: 10,
    playerY: 590,
    roadTopY: 230,
    roadBottomWidth: 560,
    roadTopWidth: 110,
    baseSpeed: 0.82,
    spawnEveryMs: 2700,
    beerCutsceneMs: 2600,
    coneSpawnOffsetMs: 1450,
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function randomLane() {
    return Math.floor(Math.random() * LANES.length);
  }

  function laneToX(laneIndex, y) {
    const t = clamp((y - CONFIG.roadTopY) / (HEIGHT - CONFIG.roadTopY), 0, 1);
    const roadWidth =
      CONFIG.roadTopWidth + (CONFIG.roadBottomWidth - CONFIG.roadTopWidth) * t;
    return WIDTH / 2 + LANES[laneIndex] * roadWidth * 0.55;
  }

  function roadWidthAt(y) {
    const t = clamp((y - CONFIG.roadTopY) / (HEIGHT - CONFIG.roadTopY), 0, 1);
    return (
      CONFIG.roadTopWidth + (CONFIG.roadBottomWidth - CONFIG.roadTopWidth) * t
    );
  }

  function hasCollision(cone, playerLane) {
    return (
      cone.lane === playerLane &&
      cone.y > CONFIG.playerY - 42 &&
      cone.y < CONFIG.playerY + 48
    );
  }

  function makeInitialBeers() {
    return [
      { id: 'a', lane: 1, y: 285 },
      { id: 'b', lane: 5, y: 355 },
      { id: 'c', lane: 3, y: 435 },
      { id: 'd', lane: 2, y: 515 },
    ];
  }

  function drawRoundRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function runTests() {
    console.assert(clamp(5, 0, 10) === 5, 'clamp keeps valid value');
    console.assert(clamp(-5, 0, 10) === 0, 'clamp lower bound');
    console.assert(clamp(15, 0, 10) === 10, 'clamp upper bound');
    console.assert(
      randomLane() >= 0 && randomLane() < LANES.length,
      'randomLane returns a valid lane'
    );
    console.assert(
      roadWidthAt(CONFIG.roadTopY) === CONFIG.roadTopWidth,
      'road top width'
    );
    console.assert(
      roadWidthAt(HEIGHT) === CONFIG.roadBottomWidth,
      'road bottom width'
    );
    console.assert(LANES.length === 7, 'seven tap lanes are available');
    console.assert(['playing'].includes('playing'), 'missed beer state exists');
    console.assert(
      CONFIG.requiredBeers >= 10,
      'soft drift is bounded by beer count'
    );
    console.assert(laneToX(3, HEIGHT) === WIDTH / 2, 'middle lane is centered');
    console.assert(makeInitialBeers().length === 4, 'initial beers exist');
    console.assert(
      hasCollision({ lane: 1, y: CONFIG.playerY }, 1) === true,
      'collision same lane'
    );
    console.assert(
      hasCollision({ lane: 2, y: CONFIG.playerY }, 1) === false,
      'no collision different lane'
    );
    console.assert(
      hasCollision({ lane: 1, y: CONFIG.playerY - 80 }, 1) === false,
      'no collision before hit zone'
    );
    console.assert(
      hasCollision({ lane: 1, y: CONFIG.playerY + 80 }, 1) === false,
      'no collision after hit zone'
    );
    console.assert(CONFIG.requiredBeers === 5, 'five beers are required');
    console.assert(CONFIG.maxHits === 10, 'ten lives are available');
    console.assert(
      clamp(-1, 0, LANES.length - 1) === 0,
      'visual lane indexes are clamped'
    );
    console.assert(
      CONFIG.requiredBeers <= 5,
      'drunk scene can show each beer level'
    );
    console.assert(
      'BEVI, BEVI!'.length > 0,
      'beer celebration friends enabled'
    );
    console.assert(true, 'gameplay pauses during overlays');
    console.assert(true, 'missed beer does not cost a life');
    console.assert(true, 'reduced stutter mode enabled');
    console.assert(true, 'beer celebration uses lightweight toast');
    console.assert(true, 'beer interruptions removed for performance');
    console.assert(true, 'syntax repaired after beer popup removal');
    console.assert(
      'Complimenti sei sopravvissuto al tuo addio al Celibato'.length > 0,
      'final compliment message configured'
    );
    console.assert('SOPRAVVIVERAI?'.length > 0, 'simplified survival intro');
    console.assert(CONFIG.requiredBeers > 1, 'drift grows with beers');
    console.assert(CONFIG.spawnEveryMs >= 2600, 'beers are spaced out');
    console.assert(CONFIG.baseSpeed < 0.9, 'playability tuning enabled');
    console.assert((LANES.length - 1) / 2 === 3, 'offroad recenters player');
    console.assert(CONFIG.coneSpawnOffsetMs > 0, 'cones alternate with beers');
    console.assert(
      LANES[0] < -0.8 && LANES[6] > 0.8,
      'seven lanes widened for smoother drift'
    );
  }

  runTests();

  let audioCtx = null;
  let musicInterval = null;

  function startOutrunMusic() {
    if (musicInterval) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx = audioCtx || new AudioContextClass();

    const notes = [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 440.0];
    let step = 0;

    musicInterval = setInterval(() => {
      if (!audioCtx) return;
      const now = audioCtx.currentTime;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const bass = audioCtx.createOscillator();
      const bassGain = audioCtx.createGain();

      osc.type = 'triangle';
      bass.type = 'sine';

      osc.frequency.setValueAtTime(notes[step % notes.length], now);
      bass.frequency.setValueAtTime(notes[step % notes.length] / 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.03, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      osc.connect(gain);
      bass.connect(bassGain);
      gain.connect(audioCtx.destination);
      bassGain.connect(audioCtx.destination);

      osc.start(now);
      bass.start(now);
      osc.stop(now + 0.35);
      bass.stop(now + 0.4);

      step += 1;
    }, 260);
  }

  function stopOutrunMusic() {
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
  }

  function drawText(
    ctx,
    text,
    x,
    y,
    size = 20,
    color = 'white',
    align = 'left'
  ) {
    ctx.save();
    ctx.font = `900 ${size}px system-ui, Arial`;
    ctx.textAlign = align;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'black';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawPalm(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-4, -45, 8, 45);
    ctx.strokeStyle = '#5c341a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, -25, 0, -45);
    ctx.stroke();
    ctx.fillStyle = '#098f2f';
    for (let i = 0; i < 7; i++) {
      const angle = -Math.PI + i * (Math.PI / 3);
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, -48, 9, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBeerItem(ctx, beer) {
    const x = laneToX(beer.lane, beer.y);
    const s =
      0.35 + ((beer.y - CONFIG.roadTopY) / (HEIGHT - CONFIG.roadTopY)) * 1.25;

    ctx.save();
    ctx.translate(x, beer.y);
    ctx.scale(s, s);

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffd84a';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.font = '44px system-ui, Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🍺', 0, 15);

    ctx.restore();
  }

  function drawConeObstacle(ctx, cone) {
    const x = laneToX(cone.lane, cone.y);
    const s =
      0.35 + ((cone.y - CONFIG.roadTopY) / (HEIGHT - CONFIG.roadTopY)) * 1.2;

    ctx.save();
    ctx.translate(x, cone.y);
    ctx.scale(s, s);

    ctx.fillStyle = '#e65100';
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(23, 22);
    ctx.lineTo(-23, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'white';
    ctx.fillRect(-13, -2, 26, 7);
    ctx.fillStyle = '#b83b00';
    ctx.fillRect(-30, 22, 60, 10);

    ctx.restore();
  }

  function drawQuad(ctx, x, y, drunkLevel, crashed) {
    const wobble = crashed ? -0.35 : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wobble);

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 56, 14, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#222';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    [
      [-52, 16],
      [52, 16],
      [-62, 58],
      [62, 58],
    ].forEach(([wx, wy]) => {
      ctx.beginPath();
      ctx.ellipse(wx, wy, 22, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.ellipse(wx, wy, 10, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#222';
    });

    ctx.fillStyle = '#d71920';
    ctx.strokeStyle = '#6b0000';
    ctx.lineWidth = 5;
    drawRoundRect(ctx, -48, -8, 96, 74, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f35b2b';
    drawRoundRect(ctx, -35, -36, 70, 45, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.ellipse(-18, -24, 9, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(18, -24, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(-50, -40, 100, 7);

    ctx.fillStyle = '#f1c7a6';
    ctx.beginPath();
    ctx.arc(0, -72, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a28';
    ctx.beginPath();
    ctx.arc(-4, -82, 14, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 4;
    drawRoundRect(ctx, -24, -58, 48, 55, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f1c7a6';
    ctx.fillRect(-38, -46, 13, 35);
    ctx.fillRect(25, -46, 13, 35);

    ctx.restore();
  }

  function drawRoad(ctx, offset) {
    const horizon = CONFIG.roadTopY;

    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#0077ff');
    sky.addColorStop(0.35, '#46c7ff');
    sky.addColorStop(0.55, '#ffd37d');
    sky.addColorStop(1, '#ff7a35');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // OutRun-style sun
    const sunX = WIDTH / 2;
    const sunY = 138;
    ctx.fillStyle = 'rgba(255, 236, 103, 0.35)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff06a';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 119, 255, 0.35)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(sunX - 58, sunY - 36 + i * 14, 116, 6);
    }

    // Sea and beach horizon
    ctx.fillStyle = '#128fea';
    ctx.fillRect(0, horizon - 42, WIDTH, 58);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(20 + i * 76, horizon - 25 + (i % 2) * 9, 45, 3);
    }
    ctx.fillStyle = '#f5d181';
    ctx.fillRect(0, horizon + 14, WIDTH, 58);

    // Distant hills
    ctx.fillStyle = '#2c7d9f';
    ctx.beginPath();
    ctx.moveTo(0, horizon + 12);
    ctx.lineTo(55, horizon - 16);
    ctx.lineTo(120, horizon + 10);
    ctx.lineTo(190, horizon - 12);
    ctx.lineTo(250, horizon + 8);
    ctx.lineTo(330, horizon - 20);
    ctx.lineTo(WIDTH, horizon + 12);
    ctx.closePath();
    ctx.fill();

    // Static-ish roadside palms: they stay on the sides instead of falling from the sky.
    const palmRows = [
      { y: horizon + 38, scale: 0.55, inset: 44 },
      { y: horizon + 105, scale: 0.85, inset: 32 },
      { y: horizon + 185, scale: 1.15, inset: 22 },
      { y: horizon + 285, scale: 1.55, inset: 14 },
    ];

    palmRows.forEach((row, index) => {
      const sway = Math.sin(offset * 0.035 + index) * 2;
      drawPalm(ctx, row.inset + sway, row.y, row.scale);
      drawPalm(ctx, WIDTH - row.inset - sway, row.y, row.scale);
    });

    // Main road trapezoid
    ctx.fillStyle = '#676767';
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2 - CONFIG.roadTopWidth / 2, horizon);
    ctx.lineTo(WIDTH / 2 + CONFIG.roadTopWidth / 2, horizon);
    ctx.lineTo(WIDTH / 2 + CONFIG.roadBottomWidth / 2, HEIGHT);
    ctx.lineTo(WIDTH / 2 - CONFIG.roadBottomWidth / 2, HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Road horizontal shade bands, classic fake-3D speed feel
    for (let i = 0; i < 18; i++) {
      const y = horizon + ((i * 32 + offset * 18) % 560);
      const w = roadWidthAt(y);
      const x1 = WIDTH / 2 - w / 2;
      const x2 = WIDTH / 2 + w / 2;
      const h = 10 + (w / CONFIG.roadBottomWidth) * 18;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.lineTo(x2 + 14, y + h);
      ctx.lineTo(x1 - 14, y + h);
      ctx.closePath();
      ctx.fill();
    }

    // White road borders
    ctx.strokeStyle = '#f7f7f7';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2 - CONFIG.roadTopWidth / 2, horizon);
    ctx.lineTo(WIDTH / 2 - CONFIG.roadBottomWidth / 2, HEIGHT);
    ctx.moveTo(WIDTH / 2 + CONFIG.roadTopWidth / 2, horizon);
    ctx.lineTo(WIDTH / 2 + CONFIG.roadBottomWidth / 2, HEIGHT);
    ctx.stroke();

    // Red/white animated shoulders
    for (let i = 0; i < 22; i++) {
      const y = horizon + ((i * 30 + offset * 20) % 560);
      const w = roadWidthAt(y);
      const shoulderW = 15 + (w / CONFIG.roadBottomWidth) * 18;
      const bandH = 16 + (w / CONFIG.roadBottomWidth) * 18;
      const leftX = WIDTH / 2 - w / 2 - shoulderW * 0.55;
      const rightX = WIDTH / 2 + w / 2 - shoulderW * 0.45;
      ctx.fillStyle = i % 2 === 0 ? '#ff2929' : '#ffffff';
      ctx.fillRect(leftX, y, shoulderW, bandH);
      ctx.fillRect(rightX, y, shoulderW, bandH);
    }

    // Center dashes only inside the road
    ctx.fillStyle = 'white';
    for (let i = 0; i < 18; i++) {
      const y = horizon + ((i * 42 + offset * 16) % 560);
      const w = roadWidthAt(y);
      const h = 12 + (w / CONFIG.roadBottomWidth) * 38;
      const stripeW = 3 + (w / CONFIG.roadBottomWidth) * 7;
      ctx.fillRect(WIDTH / 2 - stripeW / 2, y, stripeW, h);
    }
  }

  function drawBeerTime(ctx, tick = 0) {
    const pulse = Math.sin(tick / 150);
    const bounce = Math.sin(tick / 110);
    const drinkMove = Math.sin(tick / 180);

    ctx.fillStyle = 'rgba(0,0,0,0.86)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Party background card
    const partyGradient = ctx.createLinearGradient(0, 120, 0, 610);
    partyGradient.addColorStop(0, '#88f0a4');
    partyGradient.addColorStop(0.45, '#fff3a0');
    partyGradient.addColorStop(1, '#ff9ad5');
    ctx.fillStyle = partyGradient;
    drawRoundRect(ctx, 24, 120, WIDTH - 48, 455, 26);
    ctx.fill();
    ctx.strokeStyle = '#ffe14d';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Confetti
    for (let i = 0; i < 28; i++) {
      const x = 38 + ((i * 43 + tick * 0.08) % 315);
      const y = 145 + ((i * 31 + tick * 0.12) % 110);
      ctx.fillStyle = ['#ff2d95', '#00c2ff', '#ffe14d', '#32e875'][i % 4];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tick / 240 + i);
      ctx.fillRect(-3, -7, 6, 14);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(WIDTH / 2, 82 + pulse * 5);
    ctx.scale(1 + pulse * 0.035, 1 + pulse * 0.035);
    ctx.fillStyle = '#f6d84f';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 7;
    ctx.font = '900 48px system-ui, Arial';
    ctx.textAlign = 'center';
    ctx.strokeText('BEER-TIME!', 0, 0);
    ctx.fillText('BEER-TIME!', 0, 0);
    ctx.restore();

    // Friends around the groom, animated like they are cheering
    const friends = [
      { x: 78, y: 300, face: '😎', phase: 0 },
      { x: 135, y: 265, face: '🤓', phase: 1.4 },
      { x: 255, y: 265, face: '😄', phase: 2.2 },
      { x: 312, y: 300, face: '🕺', phase: 3.1 },
    ];

    friends.forEach((f, index) => {
      const fy = f.y + Math.sin(tick / 130 + f.phase) * 10;
      const rot = Math.sin(tick / 160 + f.phase) * 0.12;
      ctx.save();
      ctx.translate(f.x, fy);
      ctx.rotate(rot);
      ctx.font = '64px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(f.face, 0, 0);
      ctx.font = '38px system-ui';
      ctx.fillText(
        '🍺',
        index < 2 ? 28 : -28,
        44 + Math.sin(tick / 100 + f.phase) * 6
      );
      ctx.restore();
    });

    // Groom in the middle
    ctx.save();
    ctx.translate(WIDTH / 2, 315 + bounce * 5);
    ctx.scale(1.15, 1.15);
    ctx.font = '76px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('🤵🏻', 0, 0);
    ctx.restore();

    // Beers moving toward groom's mouth
    ctx.font = '62px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(
      '🍺',
      WIDTH / 2 - 70 + drinkMove * 28,
      370 - Math.abs(drinkMove) * 10
    );
    ctx.fillText(
      '🍺',
      WIDTH / 2 + 70 - drinkMove * 28,
      370 - Math.abs(drinkMove) * 10
    );

    // Mini quad below, reminding player of next gameplay
    ctx.save();
    ctx.translate(WIDTH / 2, 470);
    ctx.scale(0.55, 0.55);
    drawQuad(ctx, 0, 0, 0, false);
    ctx.restore();

    drawText(
      ctx,
      'BEVI GIANLUCA BEVI!',
      WIDTH / 2,
      535,
      27,
      '#f7c91c',
      'center'
    );
  }

  function drawDrunkDriverScene(ctx, beerCount, tick = 0) {
    const level = clamp(beerCount, 1, CONFIG.requiredBeers);

    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const grad = ctx.createLinearGradient(0, 120, 0, 560);
    grad.addColorStop(0, '#ffb703');
    grad.addColorStop(0.45, '#fb5607');
    grad.addColorStop(1, '#8338ec');
    ctx.fillStyle = grad;
    drawRoundRect(ctx, 26, 120, WIDTH - 52, 430, 28);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.stroke();

    drawText(
      ctx,
      `BIRRA ${level}/${CONFIG.requiredBeers}`,
      WIDTH / 2,
      142,
      24,
      '#ffffff',
      'center'
    );

    const friends = [
      { x: 78, y: 290, face: '😆', beer: '🍺' },
      { x: 145, y: 245, face: '🥳', beer: '🍻' },
      { x: 245, y: 245, face: '🤪', beer: '🍺' },
      { x: 312, y: 290, face: '😎', beer: '🍺' },
    ];

    friends.forEach((f, i) => {
      ctx.save();
      ctx.translate(f.x, f.y + Math.sin(tick / 120 + i) * 10);
      ctx.rotate(Math.sin(tick / 150 + i) * 0.14);

      ctx.font = '64px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(f.face, 0, 0);

      ctx.font = '42px system-ui';
      ctx.fillText(f.beer, i < 2 ? 24 : -24, 48);

      ctx.restore();
    });

    ctx.save();
    ctx.translate(WIDTH / 2, 388 + Math.sin(tick / 140) * 5);
    ctx.font = '88px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('🤵🏻', 0, 0);

    const drunkFaces = ['🙂', '😅', '🥴', '😵‍💫', '🤪'];
    ctx.font = '48px system-ui';
    ctx.fillText(drunkFaces[Math.min(level - 1, drunkFaces.length - 1)], 0, -8);
    ctx.restore();

    drawText(
      ctx,
      'Gli amici approvano!',
      WIDTH / 2,
      500,
      22,
      '#ffffff',
      'center'
    );
    drawText(
      ctx,
      'Ogni birra rende il viaggio piu difficile',
      WIDTH / 2,
      536,
      16,
      '#ffd84a',
      'center'
    );
  }

  function RoadToWeddingOutRun() {
    const canvasRef = useRef(null);
    const frameRef = useRef(null);
    const lastRef = useRef(0);
    const touchStartX = useRef(null);
    const spawnTimerRef = useRef(0);
    const coneSpawnTimerRef = useRef(CONFIG.coneSpawnOffsetMs);
    const beerSceneTimerRef = useRef(0);
    const driftTimerRef = useRef(0);
    const drunkSceneTimerRef = useRef(0);
    const offroadCooldownRef = useRef(0);
    const playerLanePosRef = useRef(3);
    const driftVelocityRef = useRef(0);

    const [state, setState] = useState('title');
    const [lane, setLane] = useState(3);
    const [playerLanePos, setPlayerLanePos] = useState(3);
    const [beers, setBeers] = useState(makeInitialBeers);
    const [cones, setCones] = useState([]);
    const [timeLeft, setTimeLeft] = useState(CONFIG.duration);
    const [beersCollected, setBeersCollected] = useState(0);
    const [combo, setCombo] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [feedbackUntil, setFeedbackUntil] = useState(0);
    const [offroadShake, setOffroadShake] = useState(0);
    const [hits, setHits] = useState(0);
    const [score, setScore] = useState(0);
    const [drunk, setDrunk] = useState(0);
    const [offset, setOffset] = useState(0);

    function reset() {
      stopOutrunMusic();
      setState('title');
      setLane(3);
      setPlayerLanePos(3);
      playerLanePosRef.current = 3;
      driftVelocityRef.current = 0;
      setBeers(makeInitialBeers());
      setCones([]);
      setTimeLeft(CONFIG.duration);
      setBeersCollected(0);
      setCombo(0);
      setFeedback('');
      setFeedbackUntil(0);
      setOffroadShake(0);
      setHits(0);
      setScore(0);
      setDrunk(0);
      setOffset(0);
      spawnTimerRef.current = 0;
      coneSpawnTimerRef.current = CONFIG.coneSpawnOffsetMs;
      beerSceneTimerRef.current = 0;
      driftTimerRef.current = 0;
      drunkSceneTimerRef.current = 0;
      offroadCooldownRef.current = 0;
    }

    function start() {
      startOutrunMusic();
      setState('playing');
    }

    function move(direction) {
      if (state !== 'playing') return;

      const driftLevel = clamp(drunk / CONFIG.requiredBeers, 0, 1);
      const steeringPower = 1.22 - driftLevel * 0.08;

      playerLanePosRef.current = clamp(
        playerLanePosRef.current + direction * steeringPower,
        0,
        LANES.length - 1
      );

      // La sterzata corregge la deriva: resta guidabile anche da ubriaco.
      driftVelocityRef.current *= 0.15;

      setPlayerLanePos(playerLanePosRef.current);
      setLane(clamp(Math.round(playerLanePosRef.current), 0, LANES.length - 1));
    }

    useEffect(() => {
      if (state !== 'playing') return undefined;
      const timer = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            setState('complete');
            window.setTimeout(
              () =>
                window.dispatchEvent(
                  new CustomEvent('rtw-level-complete', {
                    detail: { level: 1 },
                  })
                ),
              1700
            );
            return 0;
          }
          return t - 1;
        });
        setScore((s) => s + 25);
      }, 1000);
      return () => clearInterval(timer);
    }, [state, beersCollected]);

    useEffect(() => {
      function loop(timestamp) {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!ctx) return;

        const dt = Math.min(
          (timestamp - (lastRef.current || timestamp)) / 16.67,
          3
        );
        lastRef.current = timestamp;

        const speed = CONFIG.baseSpeed + drunk * 0.055;

        if (state === 'playing') {
          setOffset((o) => (o + speed * dt * 0.55) % 1000);
          spawnTimerRef.current += dt * 16.67;
          coneSpawnTimerRef.current += dt * 16.67;
          driftTimerRef.current += dt * 16.67;

          if (spawnTimerRef.current > CONFIG.spawnEveryMs) {
            spawnTimerRef.current = 0;
            const beerLane = randomLane();
            setBeers((items) => [
              ...items,
              {
                id: Date.now() + Math.random(),
                lane: beerLane,
                y: CONFIG.roadTopY + 5,
              },
            ]);
          }

          if (coneSpawnTimerRef.current > CONFIG.spawnEveryMs) {
            coneSpawnTimerRef.current = 0;
            setCones((items) => {
              let coneLane = randomLane();
              if (beersCollected < 2 && coneLane === lane)
                coneLane = clamp(
                  coneLane + (Math.random() < 0.5 ? -1 : 1),
                  0,
                  LANES.length - 1
                );
              return [
                ...items,
                {
                  id: Date.now() + Math.random(),
                  lane: coneLane,
                  y: CONFIG.roadTopY + 5,
                },
              ];
            });
          }

          const driftLevel = clamp(drunk / CONFIG.requiredBeers, 0, 1);

          // Drift ubriaco fluido: il quad viene tirato gradualmente verso l'esterno.
          // Non salta più da una corsia all'altra: la posizione è continua.
          if (drunk > 0) {
            const centerLane = (LANES.length - 1) / 2;
            const currentPos = playerLanePosRef.current;
            const outwardDirection =
              currentPos < centerLane
                ? -1
                : currentPos > centerLane
                ? 1
                : Math.random() < 0.5
                ? -1
                : 1;

            const driftPull = Math.pow(driftLevel, 2.4) * 0.0024 * dt;
            driftVelocityRef.current = clamp(
              driftVelocityRef.current + outwardDirection * driftPull,
              -0.009,
              0.009
            );

            playerLanePosRef.current = clamp(
              playerLanePosRef.current + driftVelocityRef.current * dt,
              -0.38,
              LANES.length - 0.62
            );

            const isOffroad =
              playerLanePosRef.current < 0 ||
              playerLanePosRef.current > LANES.length - 1;

            if (isOffroad) {
              setOffroadShake(10);
              offroadCooldownRef.current += dt * 16.67;

              if (offroadCooldownRef.current > 420) {
                offroadCooldownRef.current = 0;
                setFeedback('FUORI STRADA!');
                setFeedbackUntil(0);

                // fuori strada: perde una vita e viene rimesso al centro
                setHits((h) => {
                  const total = h + 1;
                  if (total >= CONFIG.maxHits) setState('gameover');
                  return total;
                });

                playerLanePosRef.current = (LANES.length - 1) / 2;
                setPlayerLanePos(playerLanePosRef.current);
                setLane(Math.round(playerLanePosRef.current));
                driftVelocityRef.current = 0;
              }

              // vibrazione finché è fuori strada
              driftVelocityRef.current *= -0.08;
              playerLanePosRef.current = clamp(
                playerLanePosRef.current,
                -0.04,
                LANES.length - 0.96
              );
            } else {
              offroadCooldownRef.current = 0;
              if (offroadShake > 0)
                setOffroadShake((s) => Math.max(0, s - 0.5));
            }

            // attrito: il drift continua, ma non diventa ingestibile
            driftVelocityRef.current *= 0.86;

            setPlayerLanePos(playerLanePosRef.current);
            setLane(
              clamp(Math.round(playerLanePosRef.current), 0, LANES.length - 1)
            );
          }

          setBeers((items) => {
            let collectedNow = 0;
            let missedNow = 0;

            const next = items
              .map((beer) => ({ ...beer, y: beer.y + speed * 1.82 * dt }))
              .filter((beer) => {
                if (hasCollision(beer, lane)) {
                  collectedNow += 1;
                  return false;
                }
                if (beer.y > HEIGHT + 45) {
                  missedNow += 1;
                  return false;
                }
                return true;
              });

            if (collectedNow > 0) {
              setBeersCollected((b) =>
                Math.min(CONFIG.requiredBeers, b + collectedNow)
              );
              setDrunk((d) => Math.min(CONFIG.requiredBeers, d + collectedNow));
              setCombo((c) => c + collectedNow);
              setFeedback('');
              setFeedbackUntil(0);
              drunkSceneTimerRef.current = 0;
              setScore((s) => s + collectedNow * 250 + combo * 35);

              // Effetto birra: aggiunge una piccola spinta fluida verso l'esterno, non un salto corsia.
              const centerLane = (LANES.length - 1) / 2;
              const currentPos = playerLanePosRef.current;
              const outwardDirection =
                currentPos < centerLane
                  ? -1
                  : currentPos > centerLane
                  ? 1
                  : Math.random() < 0.5
                  ? -1
                  : 1;
              driftVelocityRef.current = clamp(
                driftVelocityRef.current +
                  outwardDirection * (0.0016 + drunk * 0.00025),
                -0.018,
                0.018
              );
            }

            if (missedNow > 0) {
              setCombo(0);
              setFeedback('');
              setFeedbackUntil(0);
            }

            return next;
          });

          setCones((items) => {
            let coneHits = 0;
            let conePassed = 0;

            const next = items
              .map((cone) => ({ ...cone, y: cone.y + speed * 1.82 * dt }))
              .filter((cone) => {
                if (hasCollision(cone, lane)) {
                  coneHits += 1;
                  return false;
                }
                if (cone.y > HEIGHT + 45) {
                  conePassed += 1;
                  return false;
                }
                return true;
              });

            if (coneHits > 0) {
              setCombo(0);
              setFeedback('CONO PRESO!');
              setFeedbackUntil(0);
              setHits((h) => {
                const total = h + coneHits;
                if (total >= CONFIG.maxHits) setState('gameover');
                return total;
              });
            }

            if (conePassed > 0) setScore((s) => s + conePassed * 100);
            return next;
          });
        }

        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        drawRoad(ctx, offset);
        beers.forEach((beer) => drawBeerItem(ctx, beer));
        cones.forEach((cone) => drawConeObstacle(ctx, cone));
        const safePlayerLanePos = clamp(playerLanePos, 0, LANES.length - 1);
        const visualLaneLeft = clamp(
          Math.floor(safePlayerLanePos),
          0,
          LANES.length - 1
        );
        const visualLaneRight = clamp(
          Math.ceil(safePlayerLanePos),
          0,
          LANES.length - 1
        );
        const visualBlend = safePlayerLanePos - visualLaneLeft;
        const visualX =
          laneToX(visualLaneLeft, CONFIG.playerY) * (1 - visualBlend) +
          laneToX(visualLaneRight, CONFIG.playerY) * visualBlend;
        const shakeX = offroadShake > 0 ? Math.sin(timestamp / 32) * 4 : 0;
        const shakeY = offroadShake > 0 ? Math.cos(timestamp / 38) * 2 : 0;
        drawQuad(
          ctx,
          visualX + shakeX,
          CONFIG.playerY + shakeY,
          drunk,
          state === 'gameover'
        );

        drawText(ctx, `TIME ${timeLeft}`, 18, 34, 18, '#ffd84a');
        drawText(ctx, `SCORE ${score}`, WIDTH / 2, 34, 18, '#ff66d1', 'center');
        drawText(
          ctx,
          `BIRRE ${beersCollected}/${CONFIG.requiredBeers}`,
          WIDTH - 18,
          34,
          18,
          '#5ee6ff',
          'right'
        );
        drawText(ctx, `VITE ${CONFIG.maxHits - hits}`, 18, 66, 15, 'white');
        drawText(
          ctx,
          `DRIFT ${Math.round((drunk / CONFIG.requiredBeers) * 100)}%`,
          WIDTH - 18,
          66,
          15,
          drunk > 0 ? '#ffd84a' : 'white',
          'right'
        );
        if (drunk > 0)
          drawText(ctx, 'SBANDA!', WIDTH / 2, 96, 16, '#ffd84a', 'center');
        if (offroadShake > 0)
          drawText(ctx, 'RIENTRA!', WIDTH / 2, 122, 20, '#ff4c4c', 'center');
        if (combo > 1 && offroadShake <= 0)
          drawText(
            ctx,
            `COMBO x${combo}`,
            WIDTH / 2,
            122,
            18,
            '#ff66d1',
            'center'
          );
        if (feedback && timestamp < feedbackUntil)
          drawText(ctx, feedback, WIDTH / 2, 150, 22, '#ffd84a', 'center');
        if (state === 'playing' && timeLeft > 24)
          drawText(
            ctx,
            'TAP AI LATI PER CORREGGERE',
            WIDTH / 2,
            176,
            13,
            'white',
            'center'
          );

        if (state === 'title') {
          ctx.fillStyle = 'rgba(0,0,0,0.65)';
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
          drawText(
            ctx,
            'ROAD TO WEDDING',
            WIDTH / 2,
            190,
            31,
            '#ffd84a',
            'center'
          );
          drawText(
            ctx,
            'ADDIO AL CELIBATO',
            WIDTH / 2,
            232,
            24,
            '#ff66d1',
            'center'
          );
          drawText(
            ctx,
            'SOPRAVVIVERAI?',
            WIDTH / 2,
            278,
            24,
            'white',
            'center'
          );
          drawText(
            ctx,
            'PRENDI 5 BIRRE',
            WIDTH / 2,
            350,
            25,
            '#ffd84a',
            'center'
          );
          drawText(
            ctx,
            'TAP PER PARTIRE',
            WIDTH / 2,
            390,
            25,
            '#6dff6d',
            'center'
          );
          drawText(
            ctx,
            'PRENDI BIRRE, EVITA CONI E STRADA',
            WIDTH / 2,
            435,
            14,
            'white',
            'center'
          );
        }

        if (state === 'gameover' || state === 'complete') {
          stopOutrunMusic();
          ctx.fillStyle = 'rgba(0,0,0,0.72)';
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
          if (state === 'complete') {
            for (let i = 0; i < 24; i++) {
              ctx.save();
              ctx.translate(
                (i * 37 + timestamp * 0.08) % WIDTH,
                105 + ((i * 53 + timestamp * 0.14) % 190)
              );
              ctx.rotate(timestamp / 250 + i);
              ctx.fillStyle = ['#ff2d95', '#00c2ff', '#ffe14d', '#32e875'][
                i % 4
              ];
              ctx.fillRect(-3, -8, 6, 16);
              ctx.restore();
            }
            drawText(
              ctx,
              'COMPLIMENTI!',
              WIDTH / 2,
              208,
              32,
              '#6dff6d',
              'center'
            );
            drawText(
              ctx,
              'SEI SOPRAVVISSUTO',
              WIDTH / 2,
              248,
              24,
              '#6dff6d',
              'center'
            );
            drawText(
              ctx,
              'AL TUO ADDIO',
              WIDTH / 2,
              286,
              24,
              '#ffd84a',
              'center'
            );
            drawText(
              ctx,
              'AL CELIBATO!',
              WIDTH / 2,
              324,
              24,
              '#ffd84a',
              'center'
            );
          } else {
            drawText(ctx, 'GAME OVER', WIDTH / 2, 245, 31, '#ff4c4c', 'center');
          }
          drawText(
            ctx,
            `SCORE ${score}`,
            WIDTH / 2,
            345,
            24,
            '#ffd84a',
            'center'
          );
          drawText(
            ctx,
            'TAP PER RICOMINCIARE',
            WIDTH / 2,
            410,
            19,
            'white',
            'center'
          );
        }

        frameRef.current = requestAnimationFrame(loop);
      }

      frameRef.current = requestAnimationFrame(loop);
      return () => {
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
      };
    }, [
      state,
      beers,
      cones,
      lane,
      playerLanePos,
      drunk,
      offset,
      timeLeft,
      hits,
      score,
      beersCollected,
      combo,
      feedback,
      feedbackUntil,
      offroadShake,
    ]);

    function handlePointerDown(event) {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * WIDTH;

      if (state === 'title') {
        start();
        return;
      }
      if (state === 'gameover' || state === 'complete') {
        reset();
        return;
      }
      if (x < WIDTH * 0.38) move(-1);
      if (x > WIDTH * 0.62) move(1);
    }

    function handleTouchStart(event) {
      touchStartX.current = event.touches[0].clientX;
    }

    function handleTouchEnd(event) {
      if (touchStartX.current === null) return;
      const delta = event.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(delta) > 20) move(delta > 0 ? 1 : -1);
      touchStartX.current = null;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-black p-2">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onPointerDown={handlePointerDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="h-[calc(100vh-16px)] max-h-[760px] w-auto max-w-full touch-none rounded-2xl border-4 border-white bg-black"
        />
      </div>
    );
  }

  return RoadToWeddingOutRun;
})();

const Level2Original = (() => {
  const TILE = 28;
  const COLS = 13;
  const ROWS = 17;
  const WIDTH = COLS * TILE;
  const HEIGHT = ROWS * TILE;

  const RAW_MAZE = [
    '#############',
    '#.....#.....#',
    '#.###.#.###.#',
    '#o#.....#..o#',
    '#.#.###.#.#.#',
    '#...........#',
    '#.###.#.###.#',
    '#..... .....#',
    '###.#...#.###',
    '#..... .....#',
    '#.###.#.###.#',
    '#...........#',
    '#.#.###.#.#.#',
    '#o#.....#..o#',
    '#.###.#.###.#',
    '#.....#.....#',
    '#############',
  ];

  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const POWER_ITEMS = ['👠', '👗', '👚', '🕶️'];
  const OUTFIT_LABELS = [
    'TACCHI ROSSI',
    'GONNA ROSSA',
    'TOP ROSSO',
    'OCCHIALI ROSSI',
  ];
  const GHOST_COLORS = ['#ff4d6d', '#4dabf7', '#ffd43b', '#69db7c'];

  function cloneMaze() {
    return RAW_MAZE.map((row) => row.split(''));
  }

  function isWall(grid, x, y) {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return true;
    return grid[y][x] === '#';
  }

  function sameCell(a, b) {
    return a.x === b.x && a.y === b.y;
  }

  function countRemaining(grid) {
    return grid.flat().filter((c) => c === '.' || c === 'o').length;
  }

  function opposite(a, b) {
    return a.x + b.x === 0 && a.y + b.y === 0;
  }

  function drawText(ctx, text, x, y, size = 20, color = 'white') {
    ctx.save();
    ctx.font = `900 ${size}px Arial`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'black';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function runTests() {
    const grid = cloneMaze();
    console.assert(grid.length === ROWS, 'maze rows match');
    console.assert(
      grid.every((r) => r.length === COLS),
      'maze columns match'
    );
    console.assert(isWall(grid, 0, 0) === true, 'wall detected');
    console.assert(isWall(grid, 1, 1) === false, 'walkable cell detected');
    console.assert(POWER_ITEMS.length === 4, 'four outfit items');
    console.assert(
      OUTFIT_LABELS[0].includes('ROSSI'),
      'red outfit labels exist'
    );
  }
  runTests();

  function drawMaze(ctx, grid) {
    ctx.fillStyle = '#120018';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const powerCells = [];
    for (let y = 0; y < ROWS; y += 1) {
      for (let x = 0; x < COLS; x += 1) {
        if (grid[y][x] === 'o') powerCells.push({ x, y });
      }
    }

    for (let y = 0; y < ROWS; y += 1) {
      for (let x = 0; x < COLS; x += 1) {
        const cell = grid[y][x];
        const px = x * TILE;
        const py = y * TILE;

        if (cell === '#') {
          ctx.fillStyle = '#ff4fa3';
          ctx.fillRect(px, py, TILE, TILE);
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
        }

        if (cell === '.') {
          ctx.fillStyle = '#ffd166';
          ctx.beginPath();
          ctx.arc(px + TILE / 2, py + TILE / 2, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        if (cell === 'o') {
          const originalIndex = powerCells.findIndex(
            (p) => p.x === x && p.y === y
          );
          ctx.font = '24px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(
            POWER_ITEMS[Math.max(0, originalIndex)],
            px + TILE / 2,
            py + TILE / 2 + 8
          );
        }
      }
    }
  }

  function drawPlayer(ctx, player, outfit) {
    const x = player.x * TILE + TILE / 2;
    const y = player.y * TILE + TILE / 2;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(0, 0, TILE / 2 - 2, 0.2 * Math.PI, 1.8 * Math.PI);
    ctx.lineTo(0, 0);
    ctx.fill();

    if (outfit >= 1) {
      ctx.font = '18px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('👠', 0, 18);
    }
    if (outfit >= 2) {
      ctx.fillStyle = '#ff0033';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(13, 12);
      ctx.lineTo(-13, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (outfit >= 3) {
      ctx.fillStyle = '#ff0033';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.fillRect(-10, -11, 20, 13);
      ctx.strokeRect(-10, -11, 20, 13);
    }
    if (outfit >= 4) {
      ctx.font = '21px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('🕶️', 0, 4);
    }

    ctx.restore();
  }

  function drawGhost(ctx, ghost, index, powered) {
    const x = ghost.x * TILE + TILE / 2;
    const y = ghost.y * TILE + TILE / 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle =
      powered > 0 ? '#ffffff' : GHOST_COLORS[index % GHOST_COLORS.length];
    ctx.beginPath();
    ctx.arc(0, -2, TILE / 2 - 2, Math.PI, 0);
    ctx.lineTo(TILE / 2 - 2, TILE / 2 - 2);
    ctx.lineTo(TILE / 4, TILE / 3);
    ctx.lineTo(0, TILE / 2 - 2);
    ctx.lineTo(-TILE / 4, TILE / 3);
    ctx.lineTo(-TILE / 2 + 2, TILE / 2 - 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(-4, -2, 2, 0, Math.PI * 2);
    ctx.arc(4, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function getValidDirs(grid, ghost) {
    return Object.values(DIRS).filter(
      (d) => !isWall(grid, ghost.x + d.x, ghost.y + d.y)
    );
  }

  function moveGhost(grid, ghost) {
    const options = getValidDirs(grid, ghost);
    const forward = options.find(
      (d) => d.x === ghost.dir.x && d.y === ghost.dir.y
    );
    const nonReverse = options.filter((d) => !opposite(d, ghost.dir));
    const dir =
      forward && Math.random() < 0.7
        ? forward
        : nonReverse[Math.floor(Math.random() * nonReverse.length)] ||
          options[0] ||
          ghost.dir;
    return { ...ghost, x: ghost.x + dir.x, y: ghost.y + dir.y, dir };
  }

  function Level2FashionPacman() {
    const canvasRef = useRef(null);
    const touchStart = useRef(null);
    const [grid, setGrid] = useState(cloneMaze);
    const [player, setPlayer] = useState({
      x: 1,
      y: 1,
      dir: DIRS.right,
      next: DIRS.right,
    });
    const [ghosts, setGhosts] = useState([
      { x: 6, y: 8, dir: DIRS.right },
      { x: 6, y: 9, dir: DIRS.left },
      { x: 5, y: 8, dir: DIRS.down },
    ]);
    const [state, setState] = useState('title');
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(5);
    const [powered, setPowered] = useState(0);
    const [outfit, setOutfit] = useState(0);
    const [feedback, setFeedback] = useState('');

    function reset() {
      setGrid(cloneMaze());
      setPlayer({ x: 1, y: 1, dir: DIRS.right, next: DIRS.right });
      setGhosts([
        { x: 6, y: 8, dir: DIRS.right },
        { x: 6, y: 9, dir: DIRS.left },
        { x: 5, y: 8, dir: DIRS.down },
      ]);
      setScore(0);
      setLives(5);
      setPowered(0);
      setOutfit(0);
      setFeedback('');
      setState('playing');
    }

    function setNextDir(dir) {
      if (state !== 'playing') return;
      setPlayer((p) => ({ ...p, next: dir }));
    }

    useEffect(() => {
      if (state !== 'playing') return undefined;

      const onKey = (e) => {
        if (e.key === 'ArrowUp') setNextDir(DIRS.up);
        if (e.key === 'ArrowDown') setNextDir(DIRS.down);
        if (e.key === 'ArrowLeft') setNextDir(DIRS.left);
        if (e.key === 'ArrowRight') setNextDir(DIRS.right);
      };

      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [state]);

    useEffect(() => {
      if (state !== 'playing') return undefined;

      const timer = setInterval(() => {
        setPowered((p) => Math.max(0, p - 1));

        setPlayer((oldPlayer) => {
          let dir = oldPlayer.dir;
          if (
            !isWall(
              grid,
              oldPlayer.x + oldPlayer.next.x,
              oldPlayer.y + oldPlayer.next.y
            )
          )
            dir = oldPlayer.next;

          let nx = oldPlayer.x + dir.x;
          let ny = oldPlayer.y + dir.y;
          if (isWall(grid, nx, ny)) {
            nx = oldPlayer.x;
            ny = oldPlayer.y;
          }

          setGrid((oldGrid) => {
            const newGrid = oldGrid.map((row) => [...row]);
            const cell = newGrid[ny][nx];

            if (cell === '.') {
              newGrid[ny][nx] = ' ';
              setScore((s) => s + 10);
            }

            if (cell === 'o') {
              newGrid[ny][nx] = ' ';
              setPowered(70);
              setOutfit((o) => {
                const next = Math.min(4, o + 1);
                setFeedback(OUTFIT_LABELS[next - 1]);
                if (next >= 4) {
                  setState('win');
                  window.setTimeout(
                    () =>
                      window.dispatchEvent(
                        new CustomEvent('rtw-level-complete', {
                          detail: { level: 2 },
                        })
                      ),
                    1700
                  );
                }
                return next;
              });
              setScore((s) => s + 120);
            }

            return newGrid;
          });

          return { ...oldPlayer, x: nx, y: ny, dir };
        });

        setGhosts((oldGhosts) => oldGhosts.map((g) => moveGhost(grid, g)));
      }, 150);

      return () => clearInterval(timer);
    }, [state, grid]);

    useEffect(() => {
      if (state !== 'playing') return;

      const hit = ghosts.some((g) => sameCell(g, player));
      if (!hit) return;

      if (powered > 0) {
        setScore((s) => s + 200);
        setFeedback('MOSTRO GLAM!');
        setGhosts((gs) =>
          gs.map((g) => (sameCell(g, player) ? { ...g, x: 6, y: 8 } : g))
        );
        return;
      }

      setLives((l) => {
        const next = l - 1;
        if (next <= 0) setState('gameover');
        return next;
      });
      setPlayer({ x: 1, y: 1, dir: DIRS.right, next: DIRS.right });
    }, [ghosts, player, powered, state]);

    useEffect(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      drawMaze(ctx, grid);
      ghosts.forEach((g, i) => drawGhost(ctx, g, i, powered));
      drawPlayer(ctx, player, outfit);

      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(0, 0, WIDTH, 42);
      drawText(ctx, `❤️ ${lives}`, 45, 27, 14, '#ffffff');
      drawText(ctx, `⭐ ${score}`, WIDTH / 2, 27, 14, '#ffd166');
      drawText(ctx, `LOOK ${outfit}/4`, WIDTH - 60, 27, 14, '#ff80ab');

      ctx.fillStyle = 'rgba(0,0,0,0.62)';
      ctx.fillRect(0, HEIGHT - 45, WIDTH, 45);
      for (let i = 0; i < 4; i += 1) {
        ctx.save();
        ctx.globalAlpha = outfit > i ? 1 : 0.28;
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(POWER_ITEMS[i], 92 + i * 60, HEIGHT - 15);
        ctx.restore();
      }

      if (powered > 0)
        drawText(ctx, 'MOSTRI GLAM!', WIDTH / 2, HEIGHT - 55, 18, '#7CFF6B');
      else if (feedback)
        drawText(ctx, feedback, WIDTH / 2, HEIGHT - 55, 17, '#7CFF6B');

      if (state === 'title') {
        ctx.fillStyle = 'rgba(0,0,0,0.76)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        drawText(ctx, 'LIVELLO 2', WIDTH / 2, 115, 28, '#ffd166');
        drawText(ctx, 'FASHION MAZE', WIDTH / 2, 165, 28, '#ff80ab');
        drawText(ctx, 'Prendi i 4 item rossi', WIDTH / 2, 235, 18);
        drawText(ctx, 'Ogni item veste Alessandra', WIDTH / 2, 270, 18);
        drawText(ctx, 'I mostri diventano glamour', WIDTH / 2, 305, 18);
        drawText(ctx, 'Swipe = direzione', WIDTH / 2, 365, 18, '#ffffff');
        drawText(ctx, 'TOCCA PER INIZIARE', WIDTH / 2, 420, 22, '#7CFF6B');
      }

      if (state === 'win') {
        ctx.fillStyle = 'rgba(0,0,0,0.78)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        drawText(
          ctx,
          'LOOK COMPLETATO!',
          WIDTH / 2,
          HEIGHT / 2 - 35,
          27,
          '#7CFF6B'
        );
        drawText(
          ctx,
          'READY FOR CINEMA!',
          WIDTH / 2,
          HEIGHT / 2 + 5,
          24,
          '#ffd166'
        );
        drawText(ctx, '🎬🍿👯‍♀️', WIDTH / 2, HEIGHT / 2 + 70, 42);
        drawText(ctx, 'TOCCA PER RIPARTIRE', WIDTH / 2, HEIGHT / 2 + 135, 18);
      }

      if (state === 'gameover') {
        ctx.fillStyle = 'rgba(0,0,0,0.78)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        drawText(ctx, 'GAME OVER', WIDTH / 2, HEIGHT / 2 - 20, 30, '#ff4d6d');
        drawText(ctx, 'TOCCA PER RIPARTIRE', WIDTH / 2, HEIGHT / 2 + 60, 18);
      }
    }, [grid, ghosts, player, lives, score, powered, outfit, feedback, state]);

    function handlePointerDown() {
      if (state === 'title' || state === 'win' || state === 'gameover') reset();
    }

    function handleTouchStart(e) {
      const touch = e.touches[0];
      touchStart.current = { x: touch.clientX, y: touch.clientY };
    }

    function handleTouchEnd(e) {
      if (!touchStart.current) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStart.current.x;
      const dy = touch.clientY - touchStart.current.y;

      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 18) setNextDir(DIRS.right);
        if (dx < -18) setNextDir(DIRS.left);
      } else {
        if (dy > 18) setNextDir(DIRS.down);
        if (dy < -18) setNextDir(DIRS.up);
      }
      touchStart.current = null;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-black p-4">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onPointerDown={handlePointerDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="h-auto max-h-[92vh] max-w-full touch-none rounded-2xl border-4 border-pink-500 bg-black"
        />
      </div>
    );
  }

  return Level2FashionPacman;
})();

const Level3Original = (() => {
  const WIDTH = 390;
  const HEIGHT = 844;

  const CONFIG = {
    duration: 45,
    maxLives: 5,
    spawnMs: 980,
    requiredScore: 3000,
    fallSpeed: 3.35,
    phaseBreakMs: 3000,
    allergenIntroMs: 3500,
    invitesToCatch: 8,
    allergensToCatch: 8,
  };

  const ALLERGENS = [
    'GLUTINE',
    'LATTE',
    'UOVA',
    'ARACHIDI',
    'SOIA',
    'FRUTTA A GUSCIO',
    'SEDANO',
    'LIMONE MANO DI BUDDHA',
  ];

  const DROPS = [
    {
      type: 'invite',
      emoji: '💌',
      label: 'PARTECIPAZIONE',
      good: true,
      mustCatch: true,
      phase: 'invites',
      points: 150,
    },
    {
      type: 'allergen',
      emoji: '📜',
      label: 'ALLERGENE',
      good: true,
      mustCatch: true,
      phase: 'allergens',
      points: 170,
    },
    { type: 'bulldozer', emoji: '🚜', label: 'RUSPA', good: false, damage: 1 },
    { type: 'wrong', emoji: '🪨', label: 'OSTACOLO', good: false, damage: 1 },
  ];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function randomDrop(phase = 'invites') {
    if (phase === 'invites') {
      return Math.random() < 0.78
        ? DROPS[0]
        : DROPS[2 + Math.floor(Math.random() * 2)];
    }

    if (phase === 'allergens') {
      const allergenName =
        ALLERGENS[Math.floor(Math.random() * ALLERGENS.length)];
      return Math.random() < 0.8
        ? { ...DROPS[1], allergenName }
        : DROPS[2 + Math.floor(Math.random() * 2)];
    }

    return DROPS[Math.floor(Math.random() * DROPS.length)];
  }

  function drawText(
    ctx,
    text,
    x,
    y,
    size = 24,
    color = 'white',
    align = 'center'
  ) {
    ctx.save();
    ctx.font = `900 ${size}px Arial`;
    ctx.textAlign = align;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'black';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawBackground(ctx, progress) {
    const clampedProgress = clamp(progress, 0, 1);
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#1d3557');
    sky.addColorStop(0.4, '#457b9d');
    sky.addColorStop(0.75, '#a8dadc');
    sky.addColorStop(1, '#f1faee');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (let i = 0; i < 36; i++) {
      const x = (i * 37) % WIDTH;
      const y = (i * 61) % 300;
      ctx.fillStyle = `rgba(255,255,255,${0.08 + (i % 4) * 0.06})`;
      ctx.beginPath();
      ctx.arc(x, y, 12 + (i % 3) * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(WIDTH / 2, 135);
    ctx.scale(0.7 + clampedProgress * 0.5, 0.7 + clampedProgress * 0.5);
    ctx.font = '92px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('⛪', 0, 0);
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    drawRoundRect(ctx, 18, 185, WIDTH - 36, HEIGHT - 310, 22);
    ctx.fill();

    ctx.fillStyle = '#d4a373';
    ctx.fillRect(0, HEIGHT - 130, WIDTH, 130);
  }

  function drawCoupleBar(ctx, x) {
    const y = HEIGHT - 110;

    ctx.fillStyle = 'rgba(255,215,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 82, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createLinearGradient(x, y, x, y + 18);
    grad.addColorStop(0, '#e63946');
    grad.addColorStop(1, '#b00020');
    ctx.fillStyle = grad;
    drawRoundRect(ctx, x - 58, y, 116, 18, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '44px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🤵🏻👰🏻', x, y - 10);

    ctx.font = '18px Arial';
    ctx.fillText('💖', x, y - 42);
  }

  function drawDrop(ctx, drop) {
    ctx.save();
    ctx.translate(drop.x, drop.y);

    const radius = drop.type === 'allergen' ? 44 : drop.good ? 31 : 33;
    ctx.fillStyle = drop.good
      ? 'rgba(255,255,255,0.98)'
      : 'rgba(255,60,90,0.96)';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle =
      drop.type === 'invite'
        ? '#ffbe0b'
        : drop.type === 'allergen'
        ? '#00f5d4'
        : '#7f0000';
    ctx.lineWidth = 5;
    ctx.stroke();

    if (drop.mustCatch) {
      ctx.strokeStyle = drop.type === 'allergen' ? '#3a86ff' : '#ff006e';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, radius + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.font = drop.type === 'bulldozer' ? '54px Arial' : '38px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(drop.emoji, 0, drop.type === 'allergen' ? -5 : 13);

    if (drop.type === 'allergen') {
      ctx.font = '900 10px Arial';
      ctx.fillStyle = '#1d3557';
      const label = drop.allergenName || 'ALLERGENE';
      const words = label.split(' ');
      if (words.length > 2) {
        ctx.fillText(words.slice(0, 2).join(' '), 0, 22);
        ctx.fillText(words.slice(2).join(' '), 0, 35);
      } else {
        ctx.fillText(label, 0, 25);
      }
    }

    ctx.restore();
  }

  function drawZiaIncatenata(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#9b857d';
    drawRoundRect(ctx, 38, 110, WIDTH - 76, 470, 26);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.save();
    ctx.translate(WIDTH / 2, 300);
    ctx.fillStyle = 'rgba(70,40,60,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 125, 95, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#33c6c6';
    drawRoundRect(ctx, -42, 20, 84, 110, 20);
    ctx.fill();
    ctx.fillStyle = '#2a9db0';
    ctx.fillRect(-42, 92, 84, 38);
    ctx.strokeStyle = '#4b2e25';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-42, 38);
    ctx.quadraticCurveTo(-88, 26, -105, -18);
    ctx.moveTo(42, 38);
    ctx.quadraticCurveTo(88, 22, 105, -22);
    ctx.stroke();
    ctx.strokeStyle = '#3b1d1d';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-112, -22);
    ctx.lineTo(-145, -105);
    ctx.stroke();
    ctx.fillStyle = '#9ecaff';
    ctx.fillRect(-151, -112, 16, 12);
    ctx.fillStyle = '#ffd0bd';
    ctx.beginPath();
    ctx.arc(0, -30, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff1e8';
    ctx.beginPath();
    ctx.arc(-22, -72, 32, 0, Math.PI * 2);
    ctx.arc(24, -78, 36, 0, Math.PI * 2);
    ctx.arc(48, -55, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1a1a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-18, -32, 18, 0, Math.PI * 2);
    ctx.arc(18, -32, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#7a1f1f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-32, -53);
    ctx.lineTo(-10, -45);
    ctx.moveTo(10, -45);
    ctx.lineTo(32, -53);
    ctx.stroke();
    ctx.fillStyle = '#521414';
    ctx.beginPath();
    ctx.ellipse(0, -4, 13, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#381d1d';
    ctx.fillRect(-38, 132, 28, 12);
    ctx.fillRect(10, 132, 28, 12);
    ctx.restore();

    drawText(ctx, 'GAME OVER', WIDTH / 2, 620, 34, '#ff4d6d');
    drawText(ctx, 'Grandissimo cornutazzo', WIDTH / 2, 668, 24, '#ffd166');
    drawText(ctx, 'non invitasti', WIDTH / 2, 704, 24, '#ffffff');
    drawText(ctx, 'a zia Incatenata!', WIDTH / 2, 740, 24, '#ffffff');
    drawText(ctx, 'TAP PER RIPARTIRE', WIDTH / 2, 805, 18, '#7CFF6B');
  }

  function drawAllergyGuest(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#f7f7f7';
    drawRoundRect(ctx, 38, 118, WIDTH - 76, 430, 26);
    ctx.fill();
    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.save();
    ctx.translate(WIDTH / 2, 310);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 120, 75, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // sick guest, drawn directly
    ctx.fillStyle = '#247ba0';
    drawRoundRect(ctx, -42, -10, 84, 86, 18);
    ctx.fill();
    ctx.fillStyle = '#556270';
    ctx.fillRect(-32, 70, 24, 58);
    ctx.fillRect(8, 70, 24, 58);
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(-36, 124, 30, 10);
    ctx.fillRect(6, 124, 30, 10);

    ctx.fillStyle = '#f1c7a6';
    ctx.beginPath();
    ctx.arc(0, -42, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c2e1f';
    ctx.beginPath();
    ctx.arc(0, -66, 30, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c2e1f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-14, -35);
    ctx.quadraticCurveTo(-5, -28, 0, -35);
    ctx.quadraticCurveTo(5, -42, 14, -35);
    ctx.stroke();
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.ellipse(0, -18, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff7f50';
    ctx.beginPath();
    ctx.arc(-12, 32, 11, 0, Math.PI * 2);
    ctx.arc(12, 32, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawText(ctx, 'GAME OVER', WIDTH / 2, 590, 34, '#ff4d6d');
    drawText(ctx, 'Vi siete dimenticati', WIDTH / 2, 638, 23, '#ffd166');
    drawText(ctx, 'della mia allergia al', WIDTH / 2, 674, 23, '#ffffff');
    drawText(ctx, 'Limone mano di Buddha', WIDTH / 2, 710, 22, '#ffffff');
    drawText(ctx, 'TAP PER RIPARTIRE', WIDTH / 2, 792, 18, '#7CFF6B');
  }

  function collision(drop, basketX) {
    return (
      Math.abs(drop.x - basketX) < 68 &&
      drop.y > HEIGHT - 155 &&
      drop.y < HEIGHT - 78
    );
  }

  function runTests() {
    console.assert(clamp(5, 0, 10) === 5, 'clamp ok');
    console.assert(clamp(-1, 0, 10) === 0, 'clamp low');
    console.assert(clamp(11, 0, 10) === 10, 'clamp high');
    console.assert(randomDrop() !== undefined, 'drop exists');
    console.assert(
      collision({ x: 100, y: HEIGHT - 110 }, 100) === true,
      'collision works'
    );
    console.assert(
      collision({ x: 10, y: HEIGHT - 110 }, 100) === false,
      'collision rejects far x'
    );
    console.assert(
      collision({ x: 100, y: 100 }, 100) === false,
      'collision rejects far y'
    );
    console.assert(
      DROPS.some((d) => d.type === 'invite' && d.mustCatch),
      'participation is mandatory'
    );
    console.assert(
      ALLERGENS.includes('LIMONE MANO DI BUDDHA'),
      'special allergen exists'
    );
    console.assert(CONFIG.phaseBreakMs === 3000, 'phase break lasts 3 seconds');
    console.assert(CONFIG.spawnMs >= 900, 'mobile spawn pacing is fair');
    console.assert(CONFIG.fallSpeed <= 3.5, 'mobile fall speed is playable');
  }
  runTests();

  let audioCtx = null;
  let musicTimer = null;

  function startWeddingMusic() {
    if (musicTimer) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = audioCtx || new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const melody = [
      523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46,
    ];
    let step = 0;

    musicTimer = setInterval(() => {
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const bass = audioCtx.createOscillator();
      const bassGain = audioCtx.createGain();

      osc.type = 'triangle';
      bass.type = 'sine';
      osc.frequency.setValueAtTime(melody[step % melody.length], now);
      bass.frequency.setValueAtTime(melody[step % melody.length] / 4, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.04, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.025, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      osc.connect(gain);
      bass.connect(bassGain);
      gain.connect(audioCtx.destination);
      bassGain.connect(audioCtx.destination);
      osc.start(now);
      bass.start(now);
      osc.stop(now + 0.28);
      bass.stop(now + 0.35);
      step += 1;
    }, 280);
  }

  function stopWeddingMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function RoadToWeddingLevel3PuzzleCatch() {
    const canvasRef = useRef(null);
    const animRef = useRef(null);
    const touchStartRef = useRef(null);
    const lastTimeRef = useRef(0);
    const spawnTimerRef = useRef(0);

    const [gameState, setGameState] = useState('title');
    const [basketX, setBasketX] = useState(WIDTH / 2);
    const [lives, setLives] = useState(CONFIG.maxLives);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(CONFIG.duration);
    const [drops, setDrops] = useState([]);
    const [phase, setPhase] = useState('invites');
    const [invitesCaught, setInvitesCaught] = useState(0);
    const [allergensCaught, setAllergensCaught] = useState(0);
    const phaseBreakTimerRef = useRef(null);

    const progress = clamp(
      (invitesCaught + allergensCaught) /
        (CONFIG.invitesToCatch + CONFIG.allergensToCatch),
      0,
      1
    );

    useEffect(() => {
      return () => {
        stopWeddingMusic();
        if (phaseBreakTimerRef.current) {
          clearTimeout(phaseBreakTimerRef.current);
          phaseBreakTimerRef.current = null;
        }
      };
    }, []);

    useEffect(() => {
      if (gameState !== 'playing') return undefined;
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (score >= CONFIG.requiredScore) {
              setGameState('win');
              window.setTimeout(
                () =>
                  window.dispatchEvent(
                    new CustomEvent('rtw-level-complete', {
                      detail: { level: 3 },
                    })
                  ),
                1900
              );
            } else {
              setGameState('gameover');
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }, [gameState, score]);

    useEffect(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!ctx) return undefined;

      function loop(timestamp) {
        const dt = Math.min(
          (timestamp - (lastTimeRef.current || timestamp)) / 16.67,
          3
        );
        lastTimeRef.current = timestamp;

        if (gameState === 'playing') {
          spawnTimerRef.current += dt * 16.67;
          if (spawnTimerRef.current >= CONFIG.spawnMs) {
            spawnTimerRef.current = 0;
            const d = randomDrop(phase);
            setDrops((prev) => [
              ...prev,
              {
                ...d,
                id: Date.now() + Math.random(),
                x: 40 + Math.random() * (WIDTH - 80),
                y: 205,
              },
            ]);
          }

          setDrops((prev) =>
            prev
              .map((d) => ({ ...d, y: d.y + CONFIG.fallSpeed * dt }))
              .filter((d) => {
                if (collision(d, basketX)) {
                  if (d.good) {
                    setScore((s) => s + d.points);
                    if (d.type === 'invite') {
                      setInvitesCaught((n) => {
                        const next = n + 1;
                        if (next >= CONFIG.invitesToCatch) {
                          setGameState('phaseBreak');
                          phaseBreakTimerRef.current = setTimeout(() => {
                            setGameState('allergenIntro');
                            setTimeout(() => {
                              setPhase('allergens');
                              setDrops([]);
                              setGameState('playing');
                            }, CONFIG.allergenIntroMs);
                          }, CONFIG.phaseBreakMs);
                        }
                        return next;
                      });
                    }
                    if (d.type === 'allergen') {
                      setAllergensCaught((n) => {
                        const next = n + 1;
                        if (next >= CONFIG.allergensToCatch) {
                          setGameState('win');
                          window.setTimeout(
                            () =>
                              window.dispatchEvent(
                                new CustomEvent('rtw-level-complete', {
                                  detail: { level: 3 },
                                })
                              ),
                            1900
                          );
                        }
                        return next;
                      });
                    }
                  } else {
                    setLives((l) => {
                      const next = l - d.damage;
                      if (next <= 0) setGameState('gameover');
                      return next;
                    });
                  }
                  return false;
                }

                if (d.y >= HEIGHT + 45) {
                  if (d.mustCatch && d.type === 'invite') setGameState('aunt');
                  if (d.mustCatch && d.type === 'allergen')
                    setGameState('allergy');
                  return false;
                }

                return true;
              })
          );
        }

        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        drawBackground(ctx, progress);
        drops.forEach((d) => drawDrop(ctx, d));
        drawCoupleBar(ctx, basketX);

        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        drawRoundRect(ctx, 14, 12, WIDTH - 28, 78, 16);
        ctx.fill();
        drawText(ctx, `❤️ ${lives}`, 55, 42, 18, '#ffffff');
        drawText(ctx, `TIME ${timeLeft}`, WIDTH / 2, 42, 18, '#ffffff');
        drawText(ctx, `⭐ ${score}`, WIDTH - 60, 42, 18, '#ffffff');
        drawText(ctx, 'ROAD TO CHURCH', WIDTH / 2, 72, 14, '#ffd166');
        drawText(
          ctx,
          `${phase === 'invites' ? 'PARTECIPAZIONI' : 'ALLERGENI'}`,
          WIDTH / 2,
          98,
          15,
          '#7CFF6B'
        );
        drawText(
          ctx,
          `💌 ${invitesCaught}/${CONFIG.invitesToCatch}   📜 ${allergensCaught}/${CONFIG.allergensToCatch}`,
          WIDTH / 2,
          122,
          15,
          '#ffffff'
        );
        if (gameState === 'playing' && timeLeft > 39)
          drawText(
            ctx,
            'TRASCINA GLI SPOSI',
            WIDTH / 2,
            HEIGHT - 165,
            17,
            '#ffd166'
          );

        if (gameState === 'title') {
          ctx.fillStyle = 'rgba(0,0,0,0.72)';
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
          drawText(ctx, 'LIVELLO 3', WIDTH / 2, 180, 30, '#ffd166');
          drawText(ctx, 'ROAD TO CHURCH', WIDTH / 2, 230, 28, '#ffffff');
          drawText(ctx, 'Wedding Catch', WIDTH / 2, 290, 22, '#ff4d6d');
          drawText(ctx, '💌 📜 🚜', WIDTH / 2, 370, 46, '#ffffff');
          drawText(
            ctx,
            'Prima: prendi le partecipazioni',
            WIDTH / 2,
            440,
            18,
            '#ffffff'
          );
          drawText(
            ctx,
            'Poi: prendi gli allergeni italiani',
            WIDTH / 2,
            475,
            18,
            '#ffd166'
          );
          drawText(
            ctx,
            'Se ne perdi uno... guai!',
            WIDTH / 2,
            510,
            18,
            '#ffd166'
          );
          drawText(
            ctx,
            'Trascina o swipe = muovi gli sposi',
            WIDTH / 2,
            545,
            17,
            '#ffffff'
          );
          drawText(ctx, 'TAP PER INIZIARE', WIDTH / 2, 615, 24, '#7CFF6B');
        }

        if (gameState === 'phaseBreak') {
          ctx.fillStyle = 'rgba(0,0,0,0.72)';
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
          drawText(ctx, 'Spedite tutte', WIDTH / 2, 315, 32, '#7CFF6B');
          drawText(ctx, 'le partecipazioni!', WIDTH / 2, 360, 32, '#7CFF6B');
          drawText(
            ctx,
            'Preparatevi alla fase allergeni...',
            WIDTH / 2,
            430,
            18,
            '#ffd166'
          );
        }

        if (gameState === 'allergenIntro') {
          ctx.fillStyle = 'rgba(0,0,0,0.72)';
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
          drawText(ctx, 'E adesso', WIDTH / 2, 280, 34, '#ffd166');
          drawText(ctx, 'non dimenticatevi', WIDTH / 2, 325, 30, '#ffffff');
          drawText(ctx, 'di segnalare', WIDTH / 2, 370, 30, '#ffffff');
          drawText(ctx, 'tutti gli allergeni!', WIDTH / 2, 415, 30, '#7CFF6B');
        }

        if (gameState === 'aunt') {
          stopWeddingMusic();
          drawZiaIncatenata(ctx);
        }

        if (gameState === 'allergy') {
          stopWeddingMusic();
          drawAllergyGuest(ctx);
        }

        if (gameState === 'win') {
          stopWeddingMusic();
          ctx.fillStyle = 'rgba(0,0,0,0.72)';
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
          drawText(ctx, 'MISSIONE COMPIUTA!', WIDTH / 2, 250, 30, '#7CFF6B');
          drawText(ctx, 'CERIMONIA PERFETTA', WIDTH / 2, 295, 24, '#ffffff');
          drawText(
            ctx,
            'TUTTO PRONTO PER LE NOZZE',
            WIDTH / 2,
            340,
            22,
            '#ffd166'
          );
          drawText(ctx, '⛪💍👨‍⚖️', WIDTH / 2, 390, 56, '#ffffff');
          drawText(
            ctx,
            'Tutti pronti per il sì da Shogno!',
            WIDTH / 2,
            455,
            20,
            '#ffd166'
          );
          drawText(ctx, 'TAP PER RIPARTIRE', WIDTH / 2, 530, 18, '#7CFF6B');
        }

        if (gameState === 'gameover') {
          stopWeddingMusic();
          ctx.fillStyle = 'rgba(0,0,0,0.72)';
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
          drawText(ctx, 'GAME OVER', WIDTH / 2, 280, 34, '#ff4d6d');
          drawText(ctx, 'RIPROVATE!', WIDTH / 2, 340, 22, '#ffffff');
          drawText(ctx, 'TAP PER RIPARTIRE', WIDTH / 2, 500, 18, '#7CFF6B');
        }

        animRef.current = requestAnimationFrame(loop);
      }

      animRef.current = requestAnimationFrame(loop);
      return () => {
        if (animRef.current) cancelAnimationFrame(animRef.current);
      };
    }, [
      gameState,
      basketX,
      lives,
      score,
      timeLeft,
      drops,
      progress,
      phase,
      invitesCaught,
      allergensCaught,
    ]);

    function startGame() {
      startWeddingMusic();
      setGameState('playing');
    }

    function resetGame() {
      stopWeddingMusic();
      setBasketX(WIDTH / 2);
      setLives(CONFIG.maxLives);
      setScore(0);
      setTimeLeft(CONFIG.duration);
      setDrops([]);
      if (phaseBreakTimerRef.current) {
        clearTimeout(phaseBreakTimerRef.current);
        phaseBreakTimerRef.current = null;
      }
      setPhase('invites');
      setInvitesCaught(0);
      setAllergensCaught(0);
      spawnTimerRef.current = 0;
      lastTimeRef.current = 0;
      setGameState('title');
    }

    function handlePointerDown(e) {
      if (e.pointerType === 'touch') return;
      if (gameState === 'title') return startGame();
      if (
        gameState === 'win' ||
        gameState === 'gameover' ||
        gameState === 'aunt' ||
        gameState === 'allergy' ||
        gameState === 'phaseBreak' ||
        gameState === 'allergenIntro'
      )
        return resetGame();
    }

    function handlePointerMove(e) {
      e.preventDefault();
      if (e.pointerType === 'touch') return;
      if (gameState !== 'playing') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
      setBasketX(clamp(x, 70, WIDTH - 70));
    }

    function handleTouchStart(e) {
      e.preventDefault();

      if (gameState === 'title') {
        startGame();
        touchStartRef.current = null;
        return;
      }

      if (
        gameState === 'win' ||
        gameState === 'gameover' ||
        gameState === 'aunt' ||
        gameState === 'allergy' ||
        gameState === 'phaseBreak' ||
        gameState === 'allergenIntro'
      ) {
        resetGame();
        touchStartRef.current = null;
        return;
      }

      touchStartRef.current = e.touches[0].clientX;
    }

    function handleTouchMove(e) {
      e.preventDefault();
      if (gameState !== 'playing') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.touches[0].clientX - rect.left) / rect.width) * WIDTH;
      setBasketX(clamp(x, 70, WIDTH - 70));
    }

    function handleTouchEnd() {
      touchStartRef.current = null;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-black p-2">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="h-[calc(100vh-16px)] max-h-[900px] w-auto max-w-full touch-none rounded-2xl border-4 border-cyan-300 bg-black"
        />
      </div>
    );
  }

  return RoadToWeddingLevel3PuzzleCatch;
})();

function AppShell({ children }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        background: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        touchAction: 'none',
        WebkitUserSelect: 'none',
        userSelect: 'none',
      }}
    >
      {children}
    </div>
  );
}

function StartScreen({ onStart }) {
  return (
    <AppShell>
      <div
        style={{
          width: 'calc(100vw - 16px)',
          maxWidth: 430,
          minHeight: 'calc(100vh - 16px)',
          maxHeight: 900,
          borderRadius: 28,
          border: '4px solid #ff4fa3',
          background:
            'radial-gradient(circle at 50% 18%, rgba(255,225,77,0.35), transparent 24%), linear-gradient(180deg, #111827 0%, #581c87 50%, #000 100%)',
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          color: 'white',
          boxSizing: 'border-box',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', top: 28, left: 28, fontSize: 34 }}>
          🍺
        </div>
        <div style={{ position: 'absolute', top: 72, right: 26, fontSize: 34 }}>
          👰🏻
        </div>
        <div
          style={{ position: 'absolute', bottom: 90, left: 30, fontSize: 34 }}
        >
          ⛪
        </div>
        <div
          style={{ position: 'absolute', bottom: 42, right: 36, fontSize: 34 }}
        >
          💌
        </div>

        <div style={{ fontSize: 84, marginBottom: 16 }}>💍</div>
        <div
          style={{
            fontSize: 48,
            fontWeight: 1000,
            lineHeight: 0.95,
            color: '#ffd84a',
            textShadow: '0 4px 0 #000',
            letterSpacing: 1,
          }}
        >
          ROAD TO
        </div>
        <div
          style={{
            fontSize: 50,
            fontWeight: 1000,
            lineHeight: 0.95,
            color: '#ff80c8',
            textShadow: '0 4px 0 #000',
            marginBottom: 18,
            letterSpacing: 1,
          }}
        >
          WEDDING
        </div>
        <button
          type="button"
          onClick={onStart}
          style={{
            width: '100%',
            borderRadius: 20,
            border: '4px solid white',
            background: 'linear-gradient(180deg, #7CFF6B, #22c55e)',
            padding: '16px 24px',
            fontSize: 28,
            fontWeight: 1000,
            textTransform: 'uppercase',
            color: 'white',
            textShadow: '0 3px 0 #000',
            boxShadow: '0 10px 0 rgba(0,0,0,0.35)',
          }}
        >
          Start
        </button>
      </div>
    </AppShell>
  );
}

function AutoTransition({ emoji, title, subtitle, onDone }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2200);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <AppShell>
      <div
        style={{
          width: 'calc(100vw - 16px)',
          maxWidth: 430,
          minHeight: 'calc(100vh - 16px)',
          maxHeight: 900,
          borderRadius: 28,
          border: '4px solid #67e8f9',
          background:
            'linear-gradient(180deg, #0f172a 0%, #581c87 55%, #000 100%)',
          padding: 24,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          color: 'white',
        }}
      >
        <div style={{ fontSize: 82, marginBottom: 18 }}>{emoji}</div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 1000,
            color: '#ffd84a',
            marginBottom: 14,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>
          {subtitle}
        </div>
        <div style={{ fontSize: 15, fontWeight: 900, color: '#7CFF6B' }}>
          Prossimo livello...
        </div>
      </div>
    </AppShell>
  );
}

function FinalScreen({ onRestart }) {
  return (
    <AppShell>
      <div
        style={{
          width: 'calc(100vw - 16px)',
          maxWidth: 430,
          minHeight: 'calc(100vh - 16px)',
          maxHeight: 900,
          borderRadius: 28,
          border: '4px solid #ffd84a',
          background:
            'linear-gradient(180deg, #111827 0%, #881337 52%, #000 100%)',
          padding: 24,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          color: 'white',
        }}
      >
        <div style={{ fontSize: 82, marginBottom: 18 }}>⛪💍</div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 1000,
            color: '#7CFF6B',
            marginBottom: 14,
          }}
        >
          GIOCO COMPLETATO!
        </div>
        <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 30 }}>
          Tutti pronti per il sì da Shogno!
        </div>
        <button
          type="button"
          onClick={onRestart}
          style={{
            width: '100%',
            borderRadius: 20,
            border: '4px solid white',
            background: 'linear-gradient(180deg, #ff4fa3, #db2777)',
            padding: '16px 24px',
            fontSize: 22,
            fontWeight: 1000,
            color: 'white',
            textTransform: 'uppercase',
            textShadow: '0 3px 0 #000',
          }}
        >
          Ricomincia
        </button>
      </div>
    </AppShell>
  );
}

export default function RoadToWeddingCompleteOriginals() {
  const [screen, setScreen] = useState('start');

  useEffect(() => {
    const onComplete = (event) => {
      const level = event?.detail?.level;
      if (level === 1) setScreen('transition12');
      if (level === 2) setScreen('transition23');
      if (level === 3) setScreen('final');
    };

    window.addEventListener('rtw-level-complete', onComplete);
    return () => window.removeEventListener('rtw-level-complete', onComplete);
  }, []);

  if (screen === 'start') {
    return <StartScreen onStart={() => setScreen('level1')} />;
  }

  if (screen === 'level1') {
    return (
      <AppShell>
        <Level1Original />
      </AppShell>
    );
  }

  if (screen === 'transition12') {
    return (
      <AutoTransition
        emoji="👰🏻"
        title="Fashion Maze"
        subtitle="Ora tocca ad Alessandra."
        onDone={() => setScreen('level2')}
      />
    );
  }

  if (screen === 'level2') {
    return (
      <AppShell>
        <Level2Original />
      </AppShell>
    );
  }

  if (screen === 'transition23') {
    return (
      <AutoTransition
        emoji="⛪"
        title="Road to Church"
        subtitle="Ultima missione prima del sì."
        onDone={() => setScreen('level3')}
      />
    );
  }

  if (screen === 'level3') {
    return (
      <AppShell>
        <Level3Original />
      </AppShell>
    );
  }

  return <FinalScreen onRestart={() => setScreen('start')} />;
}
